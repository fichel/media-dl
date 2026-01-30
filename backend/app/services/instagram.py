import asyncio
from dataclasses import dataclass

import instaloader


@dataclass
class ScrapedMedia:
    is_video: bool
    display_url: str
    video_url: str | None


@dataclass
class ScrapedPost:
    shortcode: str
    caption: str
    owner: str
    items: list[ScrapedMedia]


# Simple in-memory cache: shortcode -> ScrapedPost
_cache: dict[str, ScrapedPost] = {}

_loader = instaloader.Instaloader(
    download_pictures=False,
    download_videos=False,
    download_video_thumbnails=False,
    download_geotags=False,
    download_comments=False,
    save_metadata=False,
    compress_json=False,
)


def _fetch_post_sync(shortcode: str) -> ScrapedPost:
    post = instaloader.Post.from_shortcode(_loader.context, shortcode)

    items: list[ScrapedMedia] = []

    if post.typename == "GraphSidecar":
        for node in post.get_sidecar_nodes():
            items.append(
                ScrapedMedia(
                    is_video=node.is_video,
                    display_url=node.display_url,
                    video_url=node.video_url if node.is_video else None,
                )
            )
    else:
        items.append(
            ScrapedMedia(
                is_video=post.is_video,
                display_url=post.url,
                video_url=post.video_url if post.is_video else None,
            )
        )

    scraped = ScrapedPost(
        shortcode=shortcode,
        caption=post.caption or "",
        owner=post.owner_username,
        items=items,
    )
    _cache[shortcode] = scraped
    return scraped


async def fetch_post(shortcode: str) -> ScrapedPost:
    if shortcode in _cache:
        return _cache[shortcode]
    return await asyncio.to_thread(_fetch_post_sync, shortcode)


def get_cached_post(shortcode: str) -> ScrapedPost | None:
    return _cache.get(shortcode)
