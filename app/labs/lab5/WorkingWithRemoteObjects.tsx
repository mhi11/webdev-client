"use client";

import { useState } from "react";

export default function WorkingWithRemoteObjects() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const ASSIGNMENT_API = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API = `${HTTP_SERVER}/lab5/module`;

  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: 0,
  });

  const [module, setModule] = useState({
    id: "1",
    name: "Introduction to Express",
    description: "Learn how to create REST APIs",
    course: "CS4550",
  });

  const buttonStyle =
    "rounded bg-blue-600 px-3 py-1.5 text-sm text-white";

  const inputStyle = "border rounded p-2";

  return (
    <div id="wd-working-with-remote-objects">
      <h3 className="text-xl font-semibold">
        Working With Objects
      </h3>

      <h4 className="font-semibold mt-3">
        Retrieving Objects
      </h4>

      <a
        id="wd-retrieve-assignments"
        className={buttonStyle}
        href={ASSIGNMENT_API}
      >
        Get Assignment
      </a>

      <h4 className="font-semibold mt-3">
        Retrieving Properties
      </h4>

      <a
        id="wd-retrieve-assignment-title"
        className={buttonStyle}
        href={`${ASSIGNMENT_API}/title`}
      >
        Get Title
      </a>

      <h4 className="font-semibold mt-3">
        Modifying Properties
      </h4>

      {/* Update assignment title */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-assignment-title"
          className={buttonStyle}
          href={`${ASSIGNMENT_API}/title/${encodeURIComponent(assignment.title)}`}
        >
          Update Title
        </a>

        <input
          id="wd-assignment-title"
          className={inputStyle}
          value={assignment.title}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              title: e.target.value,
            })
          }
        />
      </div>

      {/* Update assignment score */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-assignment-score"
          className={buttonStyle}
          href={`${ASSIGNMENT_API}/score/${assignment.score}`}
        >
          Update Score
        </a>

        <input
          id="wd-assignment-score"
          type="number"
          className={inputStyle}
          value={assignment.score}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              score: Number(e.target.value),
            })
          }
        />
      </div>

      {/* Update assignment completion */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-assignment-completed"
          className={buttonStyle}
          href={`${ASSIGNMENT_API}/completed/${assignment.completed}`}
        >
          Update Completed
        </a>

        <input
          id="wd-assignment-completed"
          type="checkbox"
          checked={assignment.completed}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              completed: e.target.checked,
            })
          }
        />
      </div>

      <h4 className="font-semibold mt-3">
        Module (On Your Own)
      </h4>

      <div className="flex gap-2 my-2">
        <a
          id="wd-retrieve-module"
          className={buttonStyle}
          href={MODULE_API}
        >
          Get Module
        </a>

        <a
          id="wd-retrieve-module-name"
          className={buttonStyle}
          href={`${MODULE_API}/name`}
        >
          Get Module Name
        </a>
      </div>

      {/* Update module name */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-module-name"
          className={buttonStyle}
          href={`${MODULE_API}/name/${encodeURIComponent(module.name)}`}
        >
          Update Module Name
        </a>

        <input
          id="wd-module-name"
          className={inputStyle}
          value={module.name}
          onChange={(e) =>
            setModule({
              ...module,
              name: e.target.value,
            })
          }
        />
      </div>

      {/* Update module description */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-module-description"
          className={buttonStyle}
          href={`${MODULE_API}/description/${encodeURIComponent(module.description)}`}
        >
          Update Module Description
        </a>

        <input
          id="wd-module-description"
          className={inputStyle}
          value={module.description}
          onChange={(e) =>
            setModule({
              ...module,
              description: e.target.value,
            })
          }
        />
      </div>

      <hr className="my-4" />
    </div>
  );
}