"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import Module from "./Module";
import ModulesControls from "./ModulesControls";
import {
  useModulesStore,
  type CourseModule,
} from "../../../store/modulesStore";
import * as client from "../../client";

export default function Modules() {
  const { cid } = useParams<{ cid: string }>();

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

  // Retrieve modules from the server
  useEffect(() => {
    let cancelled = false;

    const loadModules = async () => {
      try {
        const data = await client.findModulesForCourse(cid);

        if (!cancelled) {
          setModules(data);
        }
      } catch (error) {
        console.error("Unable to retrieve modules", error);

        if (!cancelled) {
          setModules([]);
        }
      }
    };

    void loadModules();

    return () => {
      cancelled = true;
    };
  }, [cid, setModules]);

  // Create a module on the server
  const onAddModule = async (moduleName: string) => {
    if (!moduleName.trim()) return;

    try {
      const created = await client.createModuleForCourse(
        cid,
        {
          name: moduleName.trim(),
          description: "",
          lessons: [],
        }
      );

      addModule(created);
    } catch (error) {
      console.error("Unable to create module", error);
      throw error;
    }
  };

  // Delete a module from the server
  const onDeleteModule = async (moduleId: string) => {
    try {
      await client.deleteModule(moduleId);

      deleteModule(moduleId);
    } catch (error) {
      console.error("Unable to delete module", error);
      alert("Unable to delete module");
    }
  };

  // Update a module on the server
  const onUpdateModule = async (module: CourseModule) => {
    try {
      const updatedModule = {
        ...module,
        editing: false,
      };

      const saved = await client.updateModule(updatedModule);

      updateModule({
        ...saved,
        editing: false,
      });
    } catch (error) {
      console.error("Unable to update module", error);
      alert("Unable to update module");
    }
  };

  return (
    <div>
      <ModulesControls
        addModule={onAddModule}
      />

      <ul id="wd-modules" className="m-0 list-none p-0">
        {courseModules.map((module) => (
          <Module
            key={module._id}
            module={module}
            deleteModule={onDeleteModule}
            editModule={editModule}
            updateModule={onUpdateModule}
          />
        ))}
      </ul>
    </div>
  );
}