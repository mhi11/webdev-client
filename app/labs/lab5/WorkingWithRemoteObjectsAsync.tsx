"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsync() {
  const [assignment, setAssignment] =
    useState<client.Assignment>({
      id: 0,
      title: "",
      description: "",
      due: "",
      completed: false,
      score: 0,
    });

  useEffect(() => {
    const fetchAssignment = async () => {
      const data = await client.fetchAssignment();
      setAssignment(data);
    };

    fetchAssignment();
  }, []);

  const updateTitle = async () => {
    const updatedAssignment = await client.updateTitle(
      assignment.title
    );

    setAssignment(updatedAssignment);
  };

  return (
    <div id="wd-working-with-remote-objects-async">
      <h3 className="text-xl font-semibold">
        Working with Objects Asynchronously
      </h3>

      <h4 className="font-semibold mt-3">
        Assignment
      </h4>

      <div className="flex flex-col gap-2 my-2">
        <input
          id="wd-assignment-title"
          className="border rounded p-2"
          value={assignment.title}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              title: e.target.value,
            })
          }
        />

        <input
          id="wd-assignment-description"
          className="border rounded p-2"
          value={assignment.description}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              description: e.target.value,
            })
          }
        />

        <input
          id="wd-assignment-score"
          type="number"
          className="border rounded p-2"
          value={assignment.score}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              score: Number(e.target.value),
            })
          }
        />

        <label className="flex items-center gap-2">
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
          Completed
        </label>

        <button
          id="wd-update-assignment-title"
          onClick={updateTitle}
          className="bg-blue-600 text-white rounded p-2"
        >
          Update Title
        </button>
      </div>

      <pre className="bg-gray-100 text-black rounded p-3 overflow-auto">
        {JSON.stringify(assignment, null, 2)}
      </pre>

      <hr className="my-4" />
    </div>
  );
}