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

import QuizResults from "../../QuizResults";

import * as client from "../../client";

import type {
  AttemptInformation,
  QuizResult,
} from "../../types";

export default function QuizResultsPage() {
  const { cid, qid } = useParams<{
    cid: string;
    qid: string;
  }>();

  const { currentUser } =
    useAccountContext();

  const isStudent =
    currentUser?.role === "STUDENT";

  const [information, setInformation] =
    useState<AttemptInformation | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const base =
    `/courses/${cid}/quizzes/${qid}`;

  // ==================== LOAD LATEST RESULT ====================

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;

      setLoading(true);
      setError("");

      if (!isStudent) {
        setInformation(null);
        setLoading(false);
        return;
      }

      try {
        const quiz =
          await client.findQuizById(qid);

        if (quiz.course !== cid) {
          throw new Error(
            "Quiz does not belong to this course."
          );
        }

        const data =
          await client.findMyAttempts(qid);

        if (
          data.latestAttempt &&
          data.latestAttempt.course !== cid
        ) {
          throw new Error(
            "Attempt does not belong to this course."
          );
        }

        if (!cancelled) {
          setInformation(data);
        }
      } catch (err) {
        if (!cancelled) {
          setInformation(null);

          setError(
            client.getErrorMessage(
              err,
              "Unable to retrieve your quiz results."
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
    isStudent,
    currentUser?._id,
  ]);

  if (!isStudent) {
    return (
      <div className="space-y-3">

        <h1 className="text-xl font-semibold">
          Access Denied
        </h1>

        <p>
          Student quiz results are available
          only to the student who submitted
          the attempt.
        </p>

        <Link
          href={base}
          className="text-blue-600 underline"
        >
          Return to Quiz
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="p-4 text-neutral-500">
        Loading quiz results...
      </p>
    );
  }

  if (error) {
    return (
      <div className="space-y-3">

        <p
          role="alert"
          className="text-red-700"
        >
          {error}
        </p>

        <Link
          href={base}
          className="text-blue-600 underline"
        >
          Return to Quiz
        </Link>
      </div>
    );
  }

  const attempt =
    information?.latestAttempt;

  if (!attempt) {
    return (
      <div className="space-y-3">

        <h1 className="text-xl font-semibold">
          No Quiz Results
        </h1>

        <p>
          You have not submitted this quiz yet.
        </p>

        <Link
          href={base}
          className="rounded bg-red-600 px-4 py-2 text-white"
        >
          Return to Quiz
        </Link>
      </div>
    );
  }

  const result: QuizResult = {
    quizSnapshot: attempt.quizSnapshot,
    answers: attempt.answers,
    results: attempt.results,
    score: attempt.score ?? 0,
    totalPoints: attempt.totalPoints,
    showCorrectAnswers:
      attempt.showCorrectAnswers,
  };

  return (
    <div id="wd-student-quiz-results">

      <Link
        href={base}
        className="mb-4 inline-block text-blue-600 hover:underline"
      >
        ← Return to Quiz
      </Link>

      <QuizResults
        result={result}
        courseId={cid}
        quizId={qid}
        attemptNumber={
          attempt.attemptNumber
        }
        submittedAt={
          attempt.submittedAt
        }
        attemptsRemaining={
          information?.attemptsRemaining
        }
        canRetake={
          information?.canStart === true
        }
      />
    </div>
  );
}