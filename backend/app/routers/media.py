import io
import zipfile

import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response, StreamingResponse

from ..schemas import DownloadRequest, FetchRequest, FetchResponse, MediaItem
from ..services.instagram import fetch_post, get_cached_post
from ..utils import extract_shortcode

router = APIRouter(prefix="/api/media", tags=["media"])

_http_client: httpx.AsyncClient | None = None


async def _get_client() -> httpx.AsyncClient:
    global _http_client
    if _http_client is None or _http_client.is_closed:
        _http_client = httpx.AsyncClient(timeout=30.0)
    return _http_client


@router.post("/fetch", response_model=FetchResponse)
async def fetch_media(req: FetchRequest):
    shortcode = extract_shortcode(req.url)
    if not shortcode:
        raise HTTPException(status_code=400, detail="Invalid Instagram URL")

    try:
        post = await fetch_post(shortcode)
    except Exception as e:
        msg = str(e)
        if "404" in msg or "not found" in msg.lower():
            raise HTTPException(status_code=404, detail="Post not found")
        if "login" in msg.lower() or "private" in msg.lower():
            raise HTTPException(status_code=403, detail="Post is private or requires login")
        raise HTTPException(status_code=500, detail=f"Failed to fetch post: {msg}")

    items = [
        MediaItem(
            index=i,
            is_video=item.is_video,
            preview_url=f"/api/media/preview/{shortcode}/{i}",
            display_url=item.display_url,
        )
        for i, item in enumerate(post.items)
    ]

    return FetchResponse(
        shortcode=post.shortcode,
        caption=post.caption,
        owner=post.owner,
        media_count=len(items),
        items=items,
    )


@router.get("/preview/{shortcode}/{index}")
async def preview_media(shortcode: str, index: int):
    post = get_cached_post(shortcode)
    if not post:
        raise HTTPException(status_code=404, detail="Post not cached. Fetch it first.")
    if index < 0 or index >= len(post.items):
        raise HTTPException(status_code=404, detail="Invalid media index")

    item = post.items[index]
    url = item.display_url

    client = await _get_client()
    resp = await client.get(url)
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="Failed to fetch media from CDN")

    content_type = resp.headers.get("content-type", "image/jpeg")
    return Response(content=resp.content, media_type=content_type)


async def _download_single(client: httpx.AsyncClient, url: str, is_video: bool) -> tuple[bytes, str, str]:
    """Download a single media item. Returns (bytes, content_type, extension)."""
    resp = await client.get(url)
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="Failed to download media from CDN")
    content_type = resp.headers.get("content-type", "video/mp4" if is_video else "image/jpeg")
    ext = "mp4" if is_video else "jpg"
    return resp.content, content_type, ext


@router.post("/download")
async def download_media(req: DownloadRequest):
    post = get_cached_post(req.shortcode)
    if not post:
        raise HTTPException(status_code=404, detail="Post not cached. Fetch it first.")

    valid_indices = [i for i in req.indices if 0 <= i < len(post.items)]
    if not valid_indices:
        raise HTTPException(status_code=400, detail="No valid media indices provided")

    client = await _get_client()

    if len(valid_indices) == 1:
        item = post.items[valid_indices[0]]
        url = item.video_url if item.is_video and item.video_url else item.display_url
        data, content_type, ext = await _download_single(client, url, item.is_video)
        filename = f"{req.shortcode}_{valid_indices[0]}.{ext}"
        return Response(
            content=data,
            media_type=content_type,
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )

    # Multiple items: create zip
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for idx in valid_indices:
            item = post.items[idx]
            url = item.video_url if item.is_video and item.video_url else item.display_url
            data, _, ext = await _download_single(client, url, item.is_video)
            zf.writestr(f"{req.shortcode}_{idx}.{ext}", data)

    buf.seek(0)
    filename = f"{req.shortcode}.zip"
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
