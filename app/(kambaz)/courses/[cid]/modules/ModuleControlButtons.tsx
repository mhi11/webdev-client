"use client";

import { FaPencilAlt, FaTrash } from "react-icons/fa";
import { FaPlus } from "react-icons/fa6";
import { IoEllipsisVertical } from "react-icons/io5";
import { BsCheckCircleFill } from "react-icons/bs";

export default function ModuleControlButtons({
  moduleId,
  deleteModule,
  editModule,
}: {
  moduleId: string;
  deleteModule: (moduleId: string) => Promise<void>;
  editModule: (moduleId: string) => void;
}) {
  return (
    <div className="ml-auto flex items-center gap-3">
      <button
        id="wd-edit-module-btn"
        type="button"
        aria-label="Edit module"
        onClick={() => editModule(moduleId)}
      >
        <FaPencilAlt className="text-neutral-600 hover:text-blue-600" />
      </button>

      <button
        id="wd-delete-module-btn"
        type="button"
        aria-label="Delete module"
        onClick={() => void deleteModule(moduleId)}
      >
        <FaTrash className="text-red-600" />
      </button>

      <BsCheckCircleFill className="text-green-600" />

      <button
        type="button"
        aria-label="Add item"
      >
        <FaPlus />
      </button>

      <button
        type="button"
        aria-label="More module options"
      >
        <IoEllipsisVertical />
      </button>
    </div>
  );
}