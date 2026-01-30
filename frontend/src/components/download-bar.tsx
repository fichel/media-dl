"use client";

interface DownloadBarProps {
  selectedCount: number;
  onDownload: () => void;
  loading: boolean;
}

export default function DownloadBar({ selectedCount, onDownload, loading }: DownloadBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <p className="text-sm text-gray-700">
          {selectedCount} item{selectedCount !== 1 && "s"} selected
        </p>
        <button
          onClick={onDownload}
          disabled={loading}
          className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Downloading
            </span>
          ) : (
            `Download${selectedCount > 1 ? " as ZIP" : ""}`
          )}
        </button>
      </div>
    </div>
  );
}
