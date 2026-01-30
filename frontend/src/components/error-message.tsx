"use client";

interface ErrorMessageProps {
  message: string;
  onDismiss: () => void;
}

export default function ErrorMessage({ message, onDismiss }: ErrorMessageProps) {
  return (
    <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
      <p className="text-sm">{message}</p>
      <button
        onClick={onDismiss}
        className="ml-4 text-red-600 hover:text-red-800 font-bold text-lg leading-none cursor-pointer"
      >
        &times;
      </button>
    </div>
  );
}
