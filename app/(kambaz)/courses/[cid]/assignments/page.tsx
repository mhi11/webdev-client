"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  FaPlus,
  FaSearch,
  FaTrash,
  FaEllipsisV,
} from "react-icons/fa";

import {
  BsGripVertical,
  BsCheckCircleFill,
} from "react-icons/bs";

import { IoDocumentTextOutline } from "react-icons/io5";

import { useAssignmentsStore } from "../../../store/assignmentsStore";
import { useAccountContext } from "../../../account/AccountContext";

import * as client from "../../client";

export default function Assignments() {
  const { cid } = useParams<{ cid: string }>();

  const { currentUser } = useAccountContext();

  const assignments = useAssignmentsStore(
    (state) => state.assignments
  );

  const setAssignments = useAssignmentsStore(
    (state) => state.setAssignments
  );

  const deleteAssignment = useAssignmentsStore(
    (state) => state.deleteAssignment
  );

  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const canEdit = currentUser?.role === "FACULTY";

  // Retrieve assignments from Express
  useEffect(() => {
    let cancelled = false;

    const loadAssignments = async () => {
      try {
        const data =
          await client.findAssignmentsForCourse(cid);

        if (!cancelled) {
          setAssignments(data);
          setError("");
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setAssignments([]);
          setError("Unable to retrieve assignments");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadAssignments();

    return () => {
      cancelled = true;
    };
  }, [cid, setAssignments]);

  // Filter assignments by course and search text
  const courseAssignments = assignments.filter(
    (assignment) =>
      assignment.course === cid &&
      assignment.title
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // Delete assignment from Express
  const onDeleteAssignment = async (
    assignmentId: string
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmed) return;

    try {
      await client.deleteAssignment(assignmentId);

      deleteAssignment(assignmentId);
    } catch (error) {
      console.error(error);
      alert("Unable to delete assignment");
    }
  };

  return (
    <div id="wd-assignments">

      {/* Assignment toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

        <div className="relative">
          <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />

          <input
            id="wd-search-assignment"
            placeholder="Search for Assignments"
            className="rounded border py-2 pl-9 pr-3 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {canEdit && (
          <div className="flex gap-2">

            <button
              id="wd-add-assignment-group"
              type="button"
              className="inline-flex items-center gap-1 rounded border px-3 py-2 text-sm"
            >
              <FaPlus />
              Group
            </button>

            <Link
              id="wd-add-assignment"
              href={`/courses/${cid}/assignments/new`}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-2 text-sm font-medium text-white"
            >
              <FaPlus />
              Assignment
            </Link>

          </div>
        )}
      </div>

      {/* Assignment group heading */}
      <div
        id="wd-assignments-title"
        className="flex items-center justify-between rounded-t border border-neutral-300 bg-neutral-200 p-3"
      >
        <div className="flex items-center gap-2">
          <BsGripVertical />
          <span className="font-semibold">
            ASSIGNMENTS
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-neutral-400 px-3 py-1 text-sm">
            40% of Total
          </span>

          <FaEllipsisV />
        </div>
      </div>

      {error && (
        <p className="my-3 text-red-600">
          {error}
        </p>
      )}

      {loading && (
        <p className="p-3 text-neutral-500">
          Loading assignments...
        </p>
      )}

      {/* Assignment list */}
      <ul
        id="wd-assignment-list"
        className="m-0 list-none p-0"
      >
        {courseAssignments.map((assignment) => (
          <li
            key={assignment._id}
            className="wd-assignment-list-item flex items-center gap-3 border border-t-0 border-neutral-300 border-l-4 border-l-green-600 p-4"
          >
            <BsGripVertical className="text-xl" />

            <IoDocumentTextOutline className="text-2xl text-green-700" />

            <div className="min-w-0 flex-1">

              <Link
                href={`/courses/${cid}/assignments/${assignment._id}`}
                className="wd-assignment-link font-semibold text-neutral-900 hover:underline"
              >
                {assignment.title}
              </Link>

              <p className="mt-1 text-sm text-neutral-600">
                Multiple Modules
                {" | "}
                Not available until {assignment.available}
                {" | "}
                Due {assignment.due}
                {" | "}
                {assignment.points} pts
              </p>

            </div>

            <BsCheckCircleFill className="text-green-600" />

            {canEdit && (
              <button
                type="button"
                id="wd-delete-assignment"
                aria-label={`Delete ${assignment.title}`}
                onClick={() =>
                  void onDeleteAssignment(assignment._id)
                }
              >
                <FaTrash className="text-red-600" />
              </button>
            )}

            <FaEllipsisV className="text-neutral-500" />
          </li>
        ))}
      </ul>

      {!loading &&
        !error &&
        courseAssignments.length === 0 && (
          <p className="p-4 text-neutral-500">
            No assignments found.
          </p>
        )}

    </div>
  );
}