"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import {
  useAccountContext,
} from "../../../../../account/AccountContext";

import QuizEditor from "../../QuizEditor";
import * as client from "../../client";

import type { Quiz } from "../../types";

import {
  isFacultyRole,
} from "../../utils";

export default function EditQuizPage() {
  const { cid, qid } = useParams<{
    cid: string;
    qid: string;
  }>();

  const { currentUser } =
    useAccountContext();

  const canEdit = isFacultyRole(
    currentUser?.role
  );

  const [quiz, setQuiz] =
    useState<Quiz | null>(null);

  const [initialTab, setInitialTab] =
    useState<"DETAILS" | "QUESTIONS">(
      "DETAILS"
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;

      setLoading(true);
      setError("");

      if (!canEdit) {
        setQuiz(null);
        setLoading(false);
        return;
      }

      try {
        const data =
          await client.findQuizById(qid);

        if (data.course !== cid) {
          throw new Error(
            "Quiz does not belong to this course."
          );
        }

        const params = new URLSearchParams(
          window.location.search
        );

        if (!cancelled) {
          setInitialTab(
            params.get("tab") === "questions"
              ? "QUESTIONS"
              : "DETAILS"
          );

          setQuiz(data);
        }
      } catch (err) {
        if (!cancelled) {
          setQuiz(null);

          setError(
            client.getErrorMessage(
              err,
              "Unable to load quiz."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    cid,
    qid,
    canEdit,
    currentUser?._id,
  ]);

  const listPath =
    `/courses/${cid}/quizzes`;

  if (!canEdit) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">
          Access Denied
        </h1>

        <p>
          Only faculty members can edit quizzes.
        </p>

        <Link
          href={listPath}
          className="text-blue-600 underline"
        >
          Return to Quizzes
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="p-4 text-neutral-500">
        Loading quiz editor...
      </p>
    );
  }

  if (!quiz) {
    return (
      <div className="space-y-3">
        <p
          role="alert"
          className="text-red-700"
        >
          {error || "Quiz not found."}
        </p>

        <Link
          href={listPath}
          className="text-blue-600 underline"
        >
          Return to Quizzes
        </Link>
      </div>
    );
  }

  return (
    <QuizEditor
      key={`${quiz._id}-${initialTab}`}
      initialQuiz={quiz}
      courseId={cid}
      initialTab={initialTab}
    />
  );
}