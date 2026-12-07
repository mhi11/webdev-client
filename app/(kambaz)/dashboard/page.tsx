"use client";

import { useState, useEffect } from "react";
import CourseCard from "./CourseCard";

import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";

import { useAccountContext } from "../account/AccountContext";
import { useEnrollmentsStore } from "../store/enrollmentsStore";

import * as client from "../courses/client";

export default function Dashboard() {
  const courses = useCoursesStore(
    (state) => state.courses
  );

  const setCourses = useCoursesStore(
    (state) => state.setCourses
  );

  const enrollments = useEnrollmentsStore(
    (state) => state.enrollments
  );

  const setEnrollments = useEnrollmentsStore(
    (state) => state.setEnrollments
  );

  const [course, setCourse] =
    useState<Course>(emptyCourse);

  const [showAllCourses, setShowAllCourses] =
    useState(false);

  const [busy, setBusy] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const { currentUser } =
    useAccountContext();

  const canEdit =
    currentUser?.role === "FACULTY" ||
    currentUser?.role === "ADMIN";

  const canEnroll =
    currentUser?.role === "STUDENT";

  const isEnrolled = (
    courseId: string
  ) =>
    currentUser
      ? enrollments.some(
          (enrollment) =>
            enrollment.user === currentUser._id &&
            enrollment.course === courseId
        )
      : false;

  const reload = async () => {
    const [courseData, enrollmentData] =
      await Promise.all([
        client.fetchAllCourses(),
        client.findMyEnrollments(),
      ]);

    setCourses(courseData);
    setEnrollments(enrollmentData);
  };

  // Retrieve dashboard data when the user changes.

  useEffect(() => {
    let cancelled = false;

    Promise.resolve()
      .then(async () => {
        if (cancelled) return;

        setLoading(true);

        if (!currentUser) {
          setCourses([]);
          setEnrollments([]);
          return;
        }

        const [courseData, enrollmentData] =
          await Promise.all([
            client.fetchAllCourses(),
            client.findMyEnrollments(),
          ]);

        if (!cancelled) {
          setCourses(courseData);
          setEnrollments(enrollmentData);
        }
      })
      .catch((error) => {
        console.error(
          "Unable to retrieve dashboard data",
          error
        );

        if (!cancelled) {
          setCourses([]);
          setEnrollments([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    currentUser,
    setCourses,
    setEnrollments,
  ]);

  const visibleCourses =
    !currentUser
      ? []
      : showAllCourses && canEnroll
        ? courses
        : courses.filter(
            (c) => isEnrolled(c._id)
          );

  // ==================== CREATE COURSE ====================

  const onAddCourse = async () => {
    if (!canEdit || busy) return;

    try {
      setBusy(true);

      await client.createCourse(course);

      await reload();

      setCourse(emptyCourse);
    } catch (error) {
      console.error(
        "Unable to create course",
        error
      );

      alert("Unable to create course");
    } finally {
      setBusy(false);
    }
  };

  // ==================== UPDATE COURSE ====================

  const onUpdateCourse = async () => {
    if (
      !canEdit ||
      busy ||
      !course._id
    ) {
      return;
    }

    try {
      setBusy(true);

      await client.updateCourse(course);

      await reload();
    } catch (error) {
      console.error(
        "Unable to update course",
        error
      );

      alert("Unable to update course");
    } finally {
      setBusy(false);
    }
  };

  // ==================== DELETE COURSE ====================

  const onDeleteCourse = async (
    courseId: string
  ) => {
    if (!canEdit || busy) return;

    if (
      !window.confirm(
        "Delete this course and all of its content?"
      )
    ) {
      return;
    }

    try {
      setBusy(true);

      await client.deleteCourse(courseId);

      await reload();

      if (course._id === courseId) {
        setCourse(emptyCourse);
      }
    } catch (error) {
      console.error(
        "Unable to delete course",
        error
      );

      alert("Unable to delete course");
    } finally {
      setBusy(false);
    }
  };

  // ==================== ENROLL ====================

  const onEnroll = async (
    courseId: string
  ) => {
    if (!canEnroll || busy) return;

    try {
      setBusy(true);

      await client.enrollInCourse(courseId);

      await reload();
    } catch (error) {
      console.error(
        "Unable to enroll",
        error
      );

      alert("Unable to enroll in course");
    } finally {
      setBusy(false);
    }
  };

  // ==================== UNENROLL ====================

  const onUnenroll = async (
    courseId: string
  ) => {
    if (!canEnroll || busy) return;

    try {
      setBusy(true);

      await client.unenrollFromCourse(
        courseId
      );

      await reload();
    } catch (error) {
      console.error(
        "Unable to unenroll",
        error
      );

      alert("Unable to unenroll from course");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div id="wd-dashboard">
      <div className="flex items-center justify-between">
        <h1 id="wd-dashboard-title">
          Dashboard
        </h1>

        {canEnroll && (
          <button
            id="wd-enrollments-toggle"
            type="button"
            onClick={() =>
              setShowAllCourses(!showAllCourses)
            }
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white"
          >
            {showAllCourses
              ? "My Courses"
              : "Enrollments"}
          </button>
        )}
      </div>

      <hr />

      {canEdit && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course

            <button
              type="button"
              id="wd-add-new-course-click"
              disabled={busy || loading}
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              onClick={() => void onAddCourse()}
            >
              Add
            </button>

            <button
              type="button"
              id="wd-update-course-click"
              disabled={busy || loading}
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
              onClick={() => void onUpdateCourse()}
            >
              Update
            </button>
          </h5>

          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) =>
              setCourse({
                ...course,
                name: e.target.value,
              })
            }
            id="wd-course-name"
            placeholder="Course name"
          />

          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({
                ...course,
                description: e.target.value,
              })
            }
            id="wd-course-description"
            placeholder="Course description"
          />

          <input
            className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.number}
            onChange={(e) =>
              setCourse({
                ...course,
                number: e.target.value,
              })
            }
            id="wd-course-number"
            placeholder="Course number"
          />

          <input
            type="date"
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.startDate}
            onChange={(e) =>
              setCourse({
                ...course,
                startDate: e.target.value,
              })
            }
            id="wd-course-start-date"
          />

          <hr />
        </>
      )}

      <h2 id="wd-dashboard-published">
        {showAllCourses && canEnroll
          ? "Available Courses"
          : "Published Courses"}
        {" "}
        ({loading ? 0 : visibleCourses.length})
      </h2>

      <hr />

      {loading && (
        <p className="p-3 text-neutral-500">
          Loading courses...
        </p>
      )}

      {!loading &&
        visibleCourses.length === 0 && (
          <p className="p-3 text-neutral-500">
            {canEnroll
              ? "No courses to display. Click Enrollments to browse available courses."
              : "No courses to display."}
          </p>
        )}

      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {!loading &&
          visibleCourses.map((c) => {
            const enrolled =
              isEnrolled(c._id);

            return (
              <div key={c._id}>
                <CourseCard
                  course={c}
                  canEdit={canEdit && enrolled}
                  canOpen={enrolled}
                  onEdit={() =>
                    setCourse(c)
                  }
                  onDelete={() =>
                    void onDeleteCourse(c._id)
                  }
                />

                {canEnroll && (
                  <button
                    id="wd-enrollment-click"
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (enrolled) {
                        void onUnenroll(c._id);
                      } else {
                        void onEnroll(c._id);
                      }
                    }}
                    className={`mt-2 w-full rounded px-4 py-2 font-medium text-white disabled:opacity-50 ${
                      enrolled
                        ? "bg-red-600"
                        : "bg-green-600"
                    }`}
                  >
                    {enrolled
                      ? "Unenroll"
                      : "Enroll"}
                  </button>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}