"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  useAccountContext,
} from "../../../../../account/AccountContext";

import QuizPlayer from "../../QuizPlayer";

import * as client from "../../client";

import type {
  QuizAttempt,
  StudentAnswer,
} from "../../types";

export default function TakeQuizPage() {
  const { cid, qid } = useParams<{
    cid: string;
    qid: string;
  }>();

  const router = useRouter();

  const { currentUser } =
    useAccountContext();

  const isStudent =
    currentUser?.role === "STUDENT";

  const [attempt, setAttempt] =
    useState<QuizAttempt | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const base =
    `/courses/${cid}/quizzes/${qid}`;

  // ==================== LOAD ACTIVE ATTEMPT ====================

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;

      setLoading(true);
      setError("");

      if (!isStudent) {
        setAttempt(null);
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

        const information =
          await client.findMyAttempts(qid);

        if (cancelled) return;

        if (information.activeAttempt) {
          if (
            information.activeAttempt.course !==
            cid
          ) {
            throw new Error(
              "Attempt does not belong to this course."
            );
          }

          setAttempt(
            information.activeAttempt
          );
        } else if (
          information.latestAttempt
        ) {
          router.replace(
            `${base}/results`
          );
        } else {
          router.replace(base);
        }
      } catch (err) {
        if (!cancelled) {
          setAttempt(null);

          setError(
            client.getErrorMessage(
              err,
              "Unable to load your quiz attempt."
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
    base,
    isStudent,
    currentUser?._id,
    router,
  ]);

  // ==================== SAVE STUDENT ANSWERS ====================

  const saveAnswers = async (
    answers: StudentAnswer[]
  ): Promise<StudentAnswer[]> => {
    if (!attempt) {
      throw new Error(
        "No active attempt."
      );
    }

    try {
      const updated =
        await client.saveAnswers(
          attempt._id,
          answers
        );

      setAttempt(updated);

      return updated.answers;
    } catch (err) {
      // Recover if the attempt expired or
      // changed while a request was running.

      const latest =
        await client.findAttemptById(
          attempt._id
        );

      if (
        latest.status === "SUBMITTED"
      ) {
        router.replace(
          `${base}/results`
        );

        return latest.answers;
      }

      setAttempt(latest);

      throw err;
    }
  };

  // ==================== SUBMIT STUDENT ATTEMPT ====================

  const submitAnswers = async (
    answers: StudentAnswer[]
  ) => {
    if (!attempt) {
      throw new Error(
        "No active attempt."
      );
    }

    const completed =
      await client.submitAttempt(
        attempt._id,
        answers
      );

    if (
      completed.status !== "SUBMITTED"
    ) {
      throw new Error(
        "Quiz submission was unsuccessful."
      );
    }

    setAttempt(completed);

    router.replace(
      `${base}/results`
    );
  };

  if (!isStudent) {
    return (
      <div className="space-y-3">

        <h1 className="text-xl font-semibold">
          Access Denied
        </h1>

        <p>
          Only students can submit quiz
          attempts. Faculty should use Preview.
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
        Loading your quiz...
      </p>
    );
  }

  if (!attempt) {
    return (
      <div className="space-y-3">

        <p
          role="alert"
          className="text-red-700"
        >
          {error || "No active quiz attempt."}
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

  return (
    <div id="wd-take-quiz-screen">

      <div className="mb-4">

        <Link
          href={base}
          className="text-blue-600 hover:underline"
        >
          ← Return to Quiz
        </Link>

        <p className="mt-2 text-sm text-neutral-600">
          Your saved answers will be available
          if you return before the time limit
          expires.
        </p>
      </div>

      <QuizPlayer
        key={attempt._id}
        quiz={attempt.quizSnapshot}
        initialAnswers={attempt.answers}
        expiresAt={attempt.expiresAt}
        attemptNumber={attempt.attemptNumber}
        onSaveAnswers={saveAnswers}
        onSubmit={submitAnswers}
      />
    </div>
  );
}