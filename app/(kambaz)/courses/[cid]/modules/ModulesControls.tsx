"use client";

import { useState } from "react";
import { FaPlus } from "react-icons/fa6";
import { IoEllipsisVertical } from "react-icons/io5";
import ModuleEditor from "./ModuleEditor";

export default function ModulesControls({
  addModule,
}: {
  addModule: (moduleName: string) => Promise<void>;
}) {
  const [moduleName, setModuleName] = useState("");
  const [showEditor, setShowEditor] = useState(false);

  const handleAddModule = async () => {
    if (!moduleName.trim()) return;

    try {
      await addModule(moduleName);

      setModuleName("");
      setShowEditor(false);
    } catch (error) {
      console.error(error);
      alert("Unable to create module");
    }
  };

  return (
    <div
      id="wd-modules-controls"
      className="mb-4 flex flex-wrap items-center justify-end gap-2"
    >
      <button
        id="wd-collapse-all"
        type="button"
        className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
      >
        Collapse All
      </button>

      <button
        id="wd-view-progress"
        type="button"
        className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
      >
        View Progress
      </button>

      <select
        id="wd-publish-all"
        className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
        defaultValue=""
      >
        <option value="">Publish All</option>
        <option value="publish">Publish all modules</option>
        <option value="unpublish">Unpublish all modules</option>
      </select>

      <button
        id="wd-add-module-btn"
        type="button"
        onClick={() => setShowEditor(true)}
        className="flex items-center gap-2 rounded bg-red-600 px-4 py-2 font-medium text-white"
      >
        <FaPlus />
        Module
      </button>

      <button
        type="button"
        aria-label="More options"
        className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2"
      >
        <IoEllipsisVertical />
      </button>

      <ModuleEditor
        show={showEditor}
        handleClose={() => setShowEditor(false)}
        moduleName={moduleName}
        setModuleName={setModuleName}
        addModule={handleAddModule}
      />
    </div>
  );
}