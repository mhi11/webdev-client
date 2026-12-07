"use client";

import {
  useState,
  useEffect,
} from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import {
  useAccountContext,
} from "../../../../../account/AccountContext";

import QuizPlayer from "../../QuizPlayer";
import QuizResults from "../../QuizResults";

import * as client from "../../client";

import type {
  Quiz,
  QuizResult,
  StudentAnswer,
} from "../../types";

import {
  isFacultyRole,
  shuffleArray,
} from "../../utils";

export default function PreviewQuizPage() {
  const { cid, qid } = useParams<{
    cid: string;
    qid: string;
  }>();

  const { currentUser } =
    useAccountContext();

  const canPreview =
    isFacultyRole(
      currentUser?.role
    );

  const [quiz, setQuiz] =
    useState<Quiz | null>(null);

  const [previewQuiz, setPreviewQuiz] =
    useState<Quiz | null>(null);

  const [result, setResult] =
    useState<QuizResult | null>(null);

  const [expiresAt, setExpiresAt] =
    useState<string | null>(null);

  const [previewNumber, setPreviewNumber] =
    useState(1);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const base =
    `/courses/${cid}/quizzes/${qid}`;

  // ==================== PREPARE PREVIEW ====================

  const preparePreview = (
    source: Quiz
  ): Quiz => ({
    ...source,

    questions: source.questions.map(
      (question) => ({
        ...question,

        choices: source.shuffleAnswers
          ? shuffleArray(question.choices)
          : [...question.choices],
      })
    ),
  });

  const getExpiration = (
    source: Quiz
  ): string | null =>
    source.timeLimit > 0
      ? new Date(
          Date.now() +
            source.timeLimit *
              60 *
              1000
        ).toISOString()
      : null;

  // ==================== LOAD QUIZ ====================

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;

      setLoading(true);
      setError("");
      setResult(null);

      if (!canPreview) {
        setQuiz(null);
        setPreviewQuiz(null);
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

        if (!cancelled) {
          setQuiz(data);

          setPreviewQuiz(
            preparePreview(data)
          );

          setExpiresAt(
            getExpiration(data)
          );
        }
      } catch (err) {
        if (!cancelled) {
          setQuiz(null);
          setPreviewQuiz(null);

          setError(
            client.getErrorMessage(
              err,
              "Unable to load quiz preview."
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
    canPreview,
    currentUser?._id,
  ]);

  // ==================== SUBMIT PREVIEW ====================

  const submitPreview = async (
    answers: StudentAnswer[]
  ) => {
    const grade =
      await client.previewQuiz(
        qid,
        answers
      );

    setResult({
      ...grade,

      quizSnapshot:
        previewQuiz ??
        grade.quizSnapshot,
    });
  };

  // ==================== RESTART PREVIEW ====================

  const restartPreview = () => {
    if (!quiz) return;

    setResult(null);

    setPreviewQuiz(
      preparePreview(quiz)
    );

    setExpiresAt(
      getExpiration(quiz)
    );

    setPreviewNumber(
      (previous) => previous + 1
    );
  };

  if (!canPreview) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">
          Access Denied
        </h1>

        <p>
          Only faculty members can preview
          quizzes.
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
        Loading quiz preview...
      </p>
    );
  }

  if (!previewQuiz) {
    return (
      <div className="space-y-3">

        <p
          role="alert"
          className="text-red-700"
        >
          {error || "Quiz not found."}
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
    <div id="wd-quiz-preview">

      <div className="mb-4 flex flex-wrap justify-between gap-3">

        <Link
          href={base}
          className="text-blue-600 hover:underline"
        >
          ← Return to Quiz
        </Link>

        {!result && (
          <Link
            href={`${base}/edit?tab=questions`}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
          >
            Edit Quiz
          </Link>
        )}
      </div>

      {result ? (
        <QuizResults
          result={result}
          courseId={cid}
          quizId={qid}
          preview
          onRetakePreview={restartPreview}
        />
      ) : (
        <QuizPlayer
          key={`${qid}-${previewNumber}`}
          quiz={previewQuiz}
          preview
          expiresAt={expiresAt}
          onSubmit={submitPreview}
        />
      )}
    </div>
  );
}