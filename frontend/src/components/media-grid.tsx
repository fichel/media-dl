"use client";

import { MediaItem } from "@/types";
import MediaCard from "./media-card";

interface MediaGridProps {
  items: MediaItem[];
  shortcode: string;
  selected: Set<number>;
  onToggle: (index: number) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  previewUrl: (shortcode: string, index: number) => string;
}

export default function MediaGrid({
  items,
  shortcode,
  selected,
  onToggle,
  onSelectAll,
  onDeselectAll,
  previewUrl,
}: MediaGridProps) {
  const allSelected = items.length > 0 && selected.size === items.length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600">
          {items.length} item{items.length !== 1 && "s"} found
        </p>
        <button
          onClick={allSelected ? onDeselectAll : onSelectAll}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
        >
          {allSelected ? "Deselect All" : "Select All"}
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <MediaCard
            key={item.index}
            item={item}
            previewSrc={previewUrl(shortcode, item.index)}
            selected={selected.has(item.index)}
            onToggle={() => onToggle(item.index)}
          />
        ))}
      </div>
    </div>
  );
}
