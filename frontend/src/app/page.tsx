"use client";

import { useState } from "react";
import { FetchResponse } from "@/types";
import { fetchMedia, previewUrl, downloadMedia } from "@/lib/api";
import UrlInput from "@/components/url-input";
import MediaGrid from "@/components/media-grid";
import DownloadBar from "@/components/download-bar";
import ErrorMessage from "@/components/error-message";

export default function Home() {
  const [post, setPost] = useState<FetchResponse | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [fetchLoading, setFetchLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFetch(url: string) {
    setError(null);
    setPost(null);
    setSelected(new Set());
    setFetchLoading(true);
    try {
      const data = await fetchMedia(url);
      setPost(data);
      setSelected(new Set(data.items.map((item) => item.index)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setFetchLoading(false);
    }
  }

  function handleToggle(index: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  function handleSelectAll() {
    if (post) {
      setSelected(new Set(post.items.map((item) => item.index)));
    }
  }

  function handleDeselectAll() {
    setSelected(new Set());
  }

  async function handleDownload() {
    if (!post || selected.size === 0) return;
    setDownloadLoading(true);
    setError(null);
    try {
      await downloadMedia({
        shortcode: post.shortcode,
        indices: Array.from(selected).sort((a, b) => a - b),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloadLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Media Downloader</h1>
        <p className="text-gray-500 mb-8">Download photos and videos from public Instagram posts</p>

        <div className="space-y-6">
          <UrlInput onFetch={handleFetch} loading={fetchLoading} />

          {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

          {post && (
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">@{post.owner}</span>
                {post.caption && (
                  <span className="ml-2">{post.caption.slice(0, 120)}{post.caption.length > 120 ? "..." : ""}</span>
                )}
              </div>
              <MediaGrid
                items={post.items}
                shortcode={post.shortcode}
                selected={selected}
                onToggle={handleToggle}
                onSelectAll={handleSelectAll}
                onDeselectAll={handleDeselectAll}
                previewUrl={previewUrl}
              />
            </div>
          )}
        </div>
      </div>

      {post && (
        <DownloadBar
          selectedCount={selected.size}
          onDownload={handleDownload}
          loading={downloadLoading}
        />
      )}
    </main>
  );
}
