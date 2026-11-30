"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";

import { useAccountContext } from "../../../../account/AccountContext";

import * as client from "../../../client";

export default function AssignmentEditor() {
  const { cid, aid } = useParams<{
    cid: string;
    aid: string;
  }>();

  const router = useRouter();

  const { currentUser } = useAccountContext();

  const canEdit = currentUser?.role === "FACULTY";
  const isNew = aid === "new";

  const addAssignment = useAssignmentsStore(
    (state) => state.addAssignment
  );

  const updateAssignment = useAssignmentsStore(
    (state) => state.updateAssignment
  );

  const [assignment, setAssignment] =
    useState<Assignment | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Retrieve the assignment when the editor opens
  useEffect(() => {
    let cancelled = false;

    const loadAssignment = async () => {
      try {
        if (isNew) {
          const newAssignment = {
            _id: "",
            course: cid,
            title: "New Assignment",
            description: "",
            points: 100,
            due: "",
            available: "",
            until: "",
          } as Assignment;

          if (!cancelled) {
            setAssignment(newAssignment);
            setError("");
          }

          return;
        }

        const assignments: Assignment[] =
          await client.findAssignmentsForCourse(cid);

        const existingAssignment = assignments.find(
          (a) => a._id === aid
        );

        if (!cancelled) {
          setAssignment(existingAssignment ?? null);

          setError(
            existingAssignment
              ? ""
              : "Assignment not found"
          );
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError("Unable to retrieve assignment");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadAssignment();

    return () => {
      cancelled = true;
    };
  }, [cid, aid, isNew]);

  // Create or update the assignment on Express
  const saveAssignment = async () => {
    if (!assignment || !canEdit || saving) return;

    if (!assignment.title.trim()) {
      alert("Please enter an assignment name");
      return;
    }

    try {
      setSaving(true);

      if (isNew) {
        const created =
          await client.createAssignmentForCourse(
            cid,
            assignment
          );

        addAssignment(created);
      } else {
        const updated =
          await client.updateAssignment(assignment);

        updateAssignment(updated);
      }

      router.push(`/courses/${cid}/assignments`);
    } catch (error) {
      console.error(error);
      alert("Unable to save assignment");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading assignment...</p>;
  }

  if (error || !assignment) {
    return (
      <div>
        <p className="mb-3 text-red-600">
          {error || "Assignment not found"}
        </p>

        <Link
          href={`/courses/${cid}/assignments`}
          className="text-blue-600 underline"
        >
          Back to Assignments
        </Link>
      </div>
    );
  }

  return (
    <div
      id="wd-assignments-editor"
      className="max-w-4xl"
    >

      <h2 className="mb-4 text-2xl font-semibold">
        {isNew ? "New Assignment" : "Assignment Editor"}
      </h2>

      {!canEdit && (
        <p className="mb-4 text-neutral-500">
          You are viewing this assignment.
        </p>
      )}

      <fieldset
        disabled={!canEdit || saving}
        className="space-y-4"
      >

        {/* Assignment name */}
        <div>
          <label
            htmlFor="wd-name"
            className="mb-1 block font-medium"
          >
            Assignment Name
          </label>

          <input
            id="wd-name"
            className="w-full rounded border p-2"
            value={assignment.title}
            onChange={(e) =>
              setAssignment({
                ...assignment,
                title: e.target.value,
              })
            }
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="wd-description"
            className="mb-1 block font-medium"
          >
            Description
          </label>

          <textarea
            id="wd-description"
            rows={8}
            className="w-full rounded border p-3"
            value={assignment.description}
            onChange={(e) =>
              setAssignment({
                ...assignment,
                description: e.target.value,
              })
            }
          />
        </div>

        {/* Assignment settings */}
        <div className="space-y-4">

          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[160px_1fr]">
            <label
              htmlFor="wd-points"
              className="sm:text-right"
            >
              Points
            </label>

            <input
              id="wd-points"
              type="number"
              min={0}
              className="rounded border p-2"
              value={assignment.points}
              onChange={(e) =>
                setAssignment({
                  ...assignment,
                  points: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[160px_1fr]">
            <label
              htmlFor="wd-group"
              className="sm:text-right"
            >
              Assignment Group
            </label>

            <select
              id="wd-group"
              className="rounded border p-2"
              defaultValue="ASSIGNMENTS"
              disabled
            >
              <option value="ASSIGNMENTS">
                ASSIGNMENTS
              </option>
            </select>
          </div>

          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[160px_1fr]">
            <label
              htmlFor="wd-display-grade-as"
              className="sm:text-right"
            >
              Display Grade as
            </label>

            <select
              id="wd-display-grade-as"
              className="rounded border p-2"
              defaultValue="Percentage"
              disabled
            >
              <option>Percentage</option>
              <option>Points</option>
              <option>Letter Grade</option>
            </select>
          </div>

          <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[160px_1fr]">
            <label className="sm:text-right">
              Submission Type
            </label>

            <div className="space-y-3 rounded border p-3">
              <select
                id="wd-submission-type"
                className="w-full rounded border p-2"
                disabled
              >
                <option>Online</option>
              </select>

              <p className="font-medium">
                Online Entry Options
              </p>

              {[
                "Text Entry",
                "Website URL",
                "Media Recordings",
                "Student Annotation",
                "File Uploads",
              ].map((option) => (
                <label
                  key={option}
                  className="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    disabled
                    defaultChecked={
                      option === "File Uploads"
                    }
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>

          {/* Assign dates */}
          <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[160px_1fr]">

            <label className="sm:text-right">
              Assign
            </label>

            <div className="space-y-4 rounded border p-4">

              <div>
                <label className="mb-1 block font-medium">
                  Assign to
                </label>

                <input
                  className="w-full rounded border p-2"
                  value="Everyone"
                  readOnly
                />
              </div>

              <div>
                <label
                  htmlFor="wd-due-date"
                  className="mb-1 block font-medium"
                >
                  Due
                </label>

                <input
                  id="wd-due-date"
                  type="date"
                  className="w-full rounded border p-2"
                  value={assignment.due ?? ""}
                  onChange={(e) =>
                    setAssignment({
                      ...assignment,
                      due: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="wd-available-from"
                    className="mb-1 block font-medium"
                  >
                    Available from
                  </label>

                  <input
                    id="wd-available-from"
                    type="date"
                    className="w-full rounded border p-2"
                    value={assignment.available ?? ""}
                    onChange={(e) =>
                      setAssignment({
                        ...assignment,
                        available: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label
                    htmlFor="wd-available-until"
                    className="mb-1 block font-medium"
                  >
                    Until
                  </label>

                  <input
                    id="wd-available-until"
                    type="date"
                    className="w-full rounded border p-2"
                    value={assignment.until ?? ""}
                    onChange={(e) =>
                      setAssignment({
                        ...assignment,
                        until: e.target.value,
                      })
                    }
                  />
                </div>

              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <hr className="my-5" />

      {/* Cancel and Save */}
      <div className="flex justify-end gap-2">

        <Link
          id="wd-cancel-assignment"
          href={`/courses/${cid}/assignments`}
          className="rounded border bg-neutral-100 px-4 py-2"
        >
          {canEdit ? "Cancel" : "Back"}
        </Link>

        {canEdit && (
          <button
            id="wd-save-assignment"
            type="button"
            onClick={() => void saveAssignment()}
            disabled={saving}
            className="rounded bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        )}

      </div>
    </div>
  );
}