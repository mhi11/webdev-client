"use client";

import {
  ReactNode,
  useState,
  useEffect,
} from "react";

import { useParams } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";

import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";

import type {
  Course,
} from "../../store/coursesStore";

import { findCourseById } from "../client";

import Link from "next/link";

import {
  useAccountContext,
} from "../../account/AccountContext";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();

  const courseId =
    typeof cid === "string" ? cid : "";

  const [loaded, setLoaded] =
    useState<{
      key: string;
      course?: Course;
    } | null>(null);

  const { currentUser } =
    useAccountContext();

  const key =
    `${currentUser?._id ?? ""}:${courseId}`;

  const course =
    loaded?.key === key
      ? loaded.course
      : undefined;

  const [
    showCourseNav,
    setShowCourseNav,
  ] = useState(true);

  useEffect(() => {
    let cancelled = false;

    if (currentUser && courseId) {
      findCourseById(courseId)
        .then((data) => {
          if (!cancelled) {
            setLoaded({
              key,
              course: data,
            });
          }
        })
        .catch(() => {
          if (!cancelled) {
            setLoaded({ key });
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [
    key,
    currentUser,
    courseId,
  ]);

  if (!currentUser) {
    return (
      <Link href="/account/signin">
        Sign in to view this course.
      </Link>
    );
  }

  if (loaded?.key !== key) {
    return <p>Loading course...</p>;
  }

  if (!course) {
    return (
      <div>
        <p>Course unavailable.</p>

        <Link
          href="/dashboard"
          className="text-blue-600 underline"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() =>
            setShowCourseNav(!showCourseNav)
          }
          title="Toggle course navigation"
        />

        <Breadcrumb course={course} />
      </h2>

      <hr className="my-3" />

      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation
              cid={courseId}
            />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}