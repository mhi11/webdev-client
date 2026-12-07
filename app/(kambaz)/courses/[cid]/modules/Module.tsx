"use client";

import { useState } from "react";

import { BsGripVertical } from "react-icons/bs";
import { FaCaretDown } from "react-icons/fa";
import { IoDocumentTextOutline } from "react-icons/io5";

import type {
  CourseModule,
} from "../../../store/modulesStore";

import ModuleControlButtons from "./ModuleControlButtons";

export default function Module({
  module,
  deleteModule,
  editModule,
  updateModule,
  canEdit = false,
}: {
  module: CourseModule;
  canEdit?: boolean;

  deleteModule: (
    moduleId: string
  ) => Promise<void>;

  editModule: (
    moduleId: string
  ) => void;

  updateModule: (
    module: CourseModule
  ) => Promise<void>;
}) {
  const [
    moduleName,
    setModuleName,
  ] = useState(module.name);

  const saveModule = async () => {
    if (
      !canEdit ||
      !moduleName.trim()
    ) {
      return;
    }

    await updateModule({
      ...module,
      name: moduleName.trim(),
      editing: false,
    });
  };

  return (
    <li className="wd-module mb-5">
      <div className="wd-title flex items-center gap-2 border border-neutral-300 bg-neutral-200 p-3 font-semibold">
        <BsGripVertical className="text-xl" />

        <FaCaretDown />

        {canEdit && module.editing ? (
          <input
            id="wd-module-name"
            className="flex-1 rounded border border-neutral-400 bg-white p-2 font-normal"
            value={moduleName}
            autoFocus
            onChange={(e) =>
              setModuleName(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void saveModule();
              }
            }}
          />
        ) : (
          <span className="flex-1">
            {module.name}
          </span>
        )}

        {canEdit && (
          <ModuleControlButtons
            moduleId={module._id}
            deleteModule={deleteModule}
            editModule={() => {
              setModuleName(module.name);
              editModule(module._id);
            }}
          />
        )}
      </div>

      {module.lessons && (
        <ul className="wd-lessons m-0 list-none p-0">
          {module.lessons.map((lesson) => (
            <li
              key={lesson._id}
              className="wd-lesson flex items-center gap-3 border border-t-0 border-neutral-300 border-l-4 border-l-green-600 bg-white p-3"
            >
              <BsGripVertical className="text-xl" />

              <IoDocumentTextOutline
                className="text-xl text-green-700"
              />

              <span className="font-medium">
                {lesson.name}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}