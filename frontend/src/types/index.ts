export interface MediaItem {
  index: number;
  is_video: boolean;
  preview_url: string;
  display_url: string;
}

export interface FetchResponse {
  shortcode: string;
  caption: string;
  owner: string;
  media_count: number;
  items: MediaItem[];
}

export interface DownloadRequest {
  shortcode: string;
  indices: number[];
}
