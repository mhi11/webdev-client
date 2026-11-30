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
  // Courses store
  const courses = useCoursesStore(
    (state) => state.courses
  );

  const addCourse = useCoursesStore(
    (state) => state.addCourse
  );

  const updateCourse = useCoursesStore(
    (state) => state.updateCourse
  );

  const deleteCourse = useCoursesStore(
    (state) => state.deleteCourse
  );

  const setCourses = useCoursesStore(
    (state) => state.setCourses
  );

  // Enrollment store
  const enrollments = useEnrollmentsStore(
    (state) => state.enrollments
  );

  const setEnrollments = useEnrollmentsStore(
    (state) => state.setEnrollments
  );

  const enroll = useEnrollmentsStore(
    (state) => state.enroll
  );

  const unenroll = useEnrollmentsStore(
    (state) => state.unenroll
  );

  // Local state
  const [course, setCourse] =
    useState<Course>(emptyCourse);

  const [showAllCourses, setShowAllCourses] =
    useState(false);

  const [busy, setBusy] = useState(false);

  const [loading, setLoading] = useState(true);

  const { currentUser } = useAccountContext();

  // Determine whether the current user is enrolled
  const isEnrolled = (courseId: string) =>
    currentUser
      ? enrollments.some(
          (e) =>
            e.user === currentUser._id &&
            e.course === courseId
        )
      : false;

  // Retrieve courses and enrollments from Express
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);

      try {
        if (!currentUser) {
          if (!cancelled) {
            setCourses([]);
            setEnrollments([]);
          }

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
      } catch (error) {
        console.error(
          "Unable to retrieve dashboard data",
          error
        );

        if (!cancelled) {
          setCourses([]);
          setEnrollments([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [currentUser, setCourses, setEnrollments]);

  // Filter the courses displayed on the Dashboard
  const visibleCourses =
    !currentUser
      ? []
      : showAllCourses
        ? courses
        : courses.filter(
            (c) => isEnrolled(c._id)
          );

  // Create a course
  const onAddCourse = async () => {
    if (!currentUser || busy) return;

    try {
      setBusy(true);

      const newCourse =
        await client.createCourse(course);

      addCourse(newCourse);

      // The backend automatically enrolls the creator
      const updatedEnrollments =
        await client.findMyEnrollments();

      setEnrollments(updatedEnrollments);
    } catch (error) {
      console.error(
        "Unable to create course or refresh enrollments",
        error
      );
      alert(
        "Unable to complete course creation. Refresh to check the saved data."
      );
    } finally {
      setBusy(false);
    }
  };

  // Update a course
  const onUpdateCourse = async () => {
    if (!currentUser || busy) return;

    try {
      setBusy(true);

      const updatedCourse =
        await client.updateCourse(course);

      updateCourse(updatedCourse);
    } catch (error) {
      console.error("Unable to update course", error);
      alert("Unable to update course");
    } finally {
      setBusy(false);
    }
  };

  // Delete a course
  const onDeleteCourse = async (courseId: string) => {
    if (!currentUser || busy) return;

    try {
      setBusy(true);

      await client.deleteCourse(courseId);

      deleteCourse(courseId);

      unenroll(currentUser._id, courseId);
    } catch (error) {
      console.error("Unable to delete course", error);
      alert("Unable to delete course");
    } finally {
      setBusy(false);
    }
  };

  // Enroll in a course
  const onEnroll = async (courseId: string) => {
    if (!currentUser || busy) return;

    try {
      setBusy(true);

      const enrollment =
        await client.enrollInCourse(courseId);

      enroll(enrollment);
    } catch (error) {
      console.error("Unable to enroll", error);
      alert("Unable to enroll in course");
    } finally {
      setBusy(false);
    }
  };

  // Unenroll from a course
  const onUnenroll = async (courseId: string) => {
    if (!currentUser || busy) return;

    try {
      setBusy(true);

      await client.unenrollFromCourse(courseId);

      unenroll(currentUser._id, courseId);
    } catch (error) {
      console.error("Unable to unenroll", error);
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

        {currentUser && (
          <button
            id="wd-enrollments-toggle"
            type="button"
            onClick={() =>
              setShowAllCourses(!showAllCourses)
            }
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white"
          >
            Enrollments
          </button>
        )}
      </div>

      <hr />

      <h5 className="flex flex-wrap items-center gap-2">
        New Course

        <button
          type="button"
          id="wd-add-new-course-click"
          disabled={busy || loading}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          onClick={onAddCourse}
        >
          Add
        </button>

        <button
          type="button"
          id="wd-update-course-click"
          disabled={busy || loading}
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
          onClick={onUpdateCourse}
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

      <h2 id="wd-dashboard-published">
        Published Courses (
          {loading ? 0 : visibleCourses.length}
        )
      </h2>

      <hr />

      {loading && (
        <p className="p-3 text-neutral-500">
          Loading courses...
        </p>
      )}

      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {!loading && visibleCourses.map((c) => {
          const enrolled = isEnrolled(c._id);

          return (
            <div key={c._id}>

              <CourseCard
                course={c}
                onEdit={() => setCourse(c)}
                onDelete={() =>
                  void onDeleteCourse(c._id)
                }
              />

              {currentUser && (
                <button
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
                  {enrolled ? "Unenroll" : "Enroll"}
                </button>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}