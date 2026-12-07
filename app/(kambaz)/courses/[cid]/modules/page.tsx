"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

import {
  useAccountContext,
} from "../../../account/AccountContext";

import Module from "./Module";
import ModulesControls from "./ModulesControls";

import {
  useModulesStore,
  type CourseModule,
} from "../../../store/modulesStore";

import * as client from "../../client";

export default function Modules() {
  const { currentUser } =
    useAccountContext();

  const canEdit =
    currentUser?.role === "FACULTY" ||
    currentUser?.role === "ADMIN";

  const { cid } =
    useParams<{ cid: string }>();

  const modules = useModulesStore(
    (state) => state.modules
  );

  const setModules = useModulesStore(
    (state) => state.setModules
  );

  const addModule = useModulesStore(
    (state) => state.addModule
  );

  const deleteModule = useModulesStore(
    (state) => state.deleteModule
  );

  const updateModule = useModulesStore(
    (state) => state.updateModule
  );

  const editModule = useModulesStore(
    (state) => state.editModule
  );

  const courseModules = modules.filter(
    (module) => module.course === cid
  );

  // ==================== LOAD MODULES ====================

  useEffect(() => {
    let cancelled = false;

    const loadModules = async () => {
      try {
        const data =
          await client.findModulesForCourse(cid);

        if (!cancelled) {
          setModules(data);
        }
      } catch (error) {
        console.error(
          "Unable to retrieve modules",
          error
        );

        if (!cancelled) {
          setModules([]);
        }
      }
    };

    void loadModules();

    return () => {
      cancelled = true;
    };
  }, [
    cid,
    setModules,
  ]);

  // ==================== CREATE MODULE ====================

  const onAddModule = async (
    moduleName: string
  ) => {
    if (
      !canEdit ||
      !moduleName.trim()
    ) {
      return;
    }

    try {
      const created =
        await client.createModuleForCourse(
          cid,
          {
            name: moduleName.trim(),
            description: "",
            lessons: [],
          }
        );

      addModule(created);
    } catch (error) {
      console.error(
        "Unable to create module",
        error
      );

      throw error;
    }
  };

  // ==================== DELETE MODULE ====================

  const onDeleteModule = async (
    moduleId: string
  ) => {
    if (!canEdit) return;

    try {
      await client.deleteModule(moduleId);

      deleteModule(moduleId);
    } catch (error) {
      console.error(
        "Unable to delete module",
        error
      );

      alert("Unable to delete module");
    }
  };

  // ==================== UPDATE MODULE ====================

  const onUpdateModule = async (
    module: CourseModule
  ) => {
    if (!canEdit) return;

    try {
      const updatedModule = {
        ...module,
        editing: false,
      };

      const saved =
        await client.updateModule(
          updatedModule
        );

      updateModule({
        ...saved,
        editing: false,
      });
    } catch (error) {
      console.error(
        "Unable to update module",
        error
      );

      alert("Unable to update module");
    }
  };

  return (
    <div>
      {canEdit && (
        <ModulesControls
          addModule={onAddModule}
        />
      )}

      <ul
        id="wd-modules"
        className="m-0 list-none p-0"
      >
        {courseModules.map((module) => (
          <Module
            key={module._id}
            module={module}
            canEdit={canEdit}
            deleteModule={onDeleteModule}
            editModule={editModule}
            updateModule={onUpdateModule}
          />
        ))}
      </ul>
    </div>
  );
}