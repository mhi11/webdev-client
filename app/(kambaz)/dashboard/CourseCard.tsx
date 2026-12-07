import Link from "next/link";
import Image from "next/image";

import type {
  Course,
} from "../store/coursesStore";

export default function CourseCard({
  course,
  onEdit,
  onDelete,
  canEdit = false,
  canOpen = true,
}: {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  canEdit?: boolean;
  canOpen?: boolean;
}) {
  const content = (
    <>
      <Image
        src={course.image}
        width={300}
        height={160}
        alt={course.name}
        className="h-40 w-full object-cover"
      />

      <div className="p-4">
        <h5 className="wd-dashboard-course-title mb-2 truncate text-lg font-semibold">
          {course.name}
        </h5>

        <p className="h-[100px] overflow-hidden text-sm text-neutral-600">
          {course.description}
        </p>
      </div>
    </>
  );

  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      {canOpen ? (
        <Link
          href={`/courses/${course._id}/home`}
          className="wd-dashboard-course-link block text-neutral-900 no-underline"
        >
          {content}
        </Link>
      ) : (
        content
      )}

      <div className="flex gap-2 px-4 pb-4">
        {canOpen && (
          <Link
            href={`/courses/${course._id}/home`}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          >
            Go
          </Link>
        )}

        {canEdit && (
          <>
            <button
              type="button"
              id="wd-edit-course-click"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm"
              onClick={onEdit}
            >
              Edit
            </button>

            <button
              type="button"
              id="wd-delete-course-click"
              className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
              onClick={onDelete}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}