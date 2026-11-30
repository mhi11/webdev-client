"use client";

export default function ModuleEditor({
  show,
  handleClose,
  moduleName,
  setModuleName,
  addModule,
}: {
  show: boolean;
  handleClose: () => void;
  moduleName: string;
  setModuleName: (name: string) => void;
  addModule: () => Promise<void>;
}) {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={handleClose}
    >
      <div
        id="wd-add-module-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wd-module-editor-title"
        className="w-full max-w-lg rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h3
            id="wd-module-editor-title"
            className="text-xl font-semibold"
          >
            Add Module
          </h3>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close dialog"
            className="text-2xl text-neutral-500"
          >
            &times;
          </button>
        </div>

        <div className="p-4">
          <label
            htmlFor="wd-module-name"
            className="mb-2 block font-medium"
          >
            Module Name
          </label>

          <input
            id="wd-module-name"
            className="w-full rounded border border-neutral-300 p-2"
            value={moduleName}
            autoFocus
            onChange={(e) =>
              setModuleName(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void addModule();
              }

              if (e.key === "Escape") {
                handleClose();
              }
            }}
          />
        </div>

        <div className="flex justify-end gap-2 border-t p-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
          >
            Cancel
          </button>

          <button
            id="wd-add-module"
            type="button"
            onClick={() => void addModule()}
            disabled={!moduleName.trim()}
            className="rounded bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            Add Module
          </button>
        </div>
      </div>
    </div>
  );
}