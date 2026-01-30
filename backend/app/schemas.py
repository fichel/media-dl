from pydantic import BaseModel


class FetchRequest(BaseModel):
    url: str


class MediaItem(BaseModel):
    index: int
    is_video: bool
    preview_url: str
    display_url: str


class FetchResponse(BaseModel):
    shortcode: str
    caption: str
    owner: str
    media_count: int
    items: list[MediaItem]


class DownloadRequest(BaseModel):
    shortcode: str
    indices: list[int]
