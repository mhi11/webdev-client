"use client";

import {
  useAccountContext,
} from "../../../account/AccountContext";

import { FaCheckCircle } from "react-icons/fa";

import {
  MdDoNotDisturbAlt,
  MdImportExport,
  MdHome,
  MdViewModule,
  MdCampaign,
  MdStar,
} from "react-icons/md";

export default function CourseStatus() {
  const { currentUser } =
    useAccountContext();

  if (
    currentUser?.role !== "FACULTY" &&
    currentUser?.role !== "ADMIN"
  ) {
    return null;
  }

  return (
    <div id="wd-course-status">
      <h2 className="mb-3 text-xl font-semibold">
        Course Status
      </h2>

      <div className="mb-1 flex gap-1">
        <button
          type="button"
          className="inline-flex min-w-0 flex-1 items-center justify-center rounded border border-neutral-300 bg-white px-1.5 py-1.5 text-xs"
        >
          <MdDoNotDisturbAlt
            className="me-1 shrink-0 text-base"
          />

          Unpublish
        </button>

        <button
          type="button"
          className="inline-flex min-w-0 flex-1 items-center justify-center rounded bg-green-600 px-1.5 py-1.5 text-xs text-white hover:bg-green-700"
        >
          <FaCheckCircle
            className="me-1 shrink-0 text-base"
          />

          Publish
        </button>
      </div>

      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdImportExport className="me-2" />
        Import Existing Content
      </button>

      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdImportExport className="me-2" />
        Import from Commons
      </button>

      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdHome className="me-2" />
        Choose Home Page
      </button>

      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdViewModule className="me-2" />
        View Course Stream
      </button>

      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdCampaign className="me-2" />
        New Announcement
      </button>

      <button
        type="button"
        id="wd-ai-status"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdStar className="me-2" />
        Sample action
      </button>
    </div>
  );
}