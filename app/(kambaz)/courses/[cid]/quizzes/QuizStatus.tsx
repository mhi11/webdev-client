
"use client";

import { FaCheckCircle } from "react-icons/fa";
import { MdBlock } from "react-icons/md";

export default function QuizStatus({
  published,
  onToggle,
  disabled = false,
  showLabel = false,
}: {
  published: boolean;
  onToggle?: () => void;
  disabled?: boolean;
  showLabel?: boolean;
}) {
  const label = published
    ? "Published"
    : "Unpublished";

  const content = (
    <>
      {published ? (
        <FaCheckCircle className="text-xl text-green-600" />
      ) : (
        <MdBlock className="text-xl text-neutral-500" />
      )}

      {showLabel && (
        <span
          className={
            published
              ? "text-green-700"
              : "text-neutral-600"
          }
        >
          {label}
        </span>
      )}
    </>
  );

  if (onToggle) {
    return (
      <button
        type="button"
        disabled={disabled}
        title={
          published
            ? "Unpublish quiz"
            : "Publish quiz"
        }
        aria-label={
          published
            ? "Unpublish quiz"
            : "Publish quiz"
        }
        onClick={onToggle}
        className="inline-flex items-center gap-2 rounded p-1 hover:bg-neutral-100 disabled:opacity-50"
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-2"
      title={label}
      aria-label={label}
    >
      {content}
    </span>
  );
}
