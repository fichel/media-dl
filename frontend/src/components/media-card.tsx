"use client";

import { MediaItem } from "@/types";

interface MediaCardProps {
  item: MediaItem;
  previewSrc: string;
  selected: boolean;
  onToggle: () => void;
}

export default function MediaCard({ item, previewSrc, selected, onToggle }: MediaCardProps) {
  return (
    <div
      onClick={onToggle}
      className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
        selected ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <div className="aspect-square bg-gray-100 relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewSrc}
          alt={`Media ${item.index + 1}`}
          className="w-full h-full object-cover"
        />
        {item.is_video && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-black/50 rounded-full p-3">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        )}
      </div>
      <div className="absolute top-2 right-2">
        <div
          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
            selected ? "bg-blue-500 border-blue-500" : "bg-white/80 border-gray-400"
          }`}
        >
          {selected && (
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
