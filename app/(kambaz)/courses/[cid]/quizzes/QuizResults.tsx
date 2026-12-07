"use client";

import Link from "next/link";

import {
  FaCheckCircle,
  FaTimesCircle,
  FaPencilAlt,
  FaRedo,
} from "react-icons/fa";

import type {
  QuizResult,
  Question,
} from "./types";

import { formatDate } from "./utils";

interface QuizResultsProps {
  result: QuizResult;
  courseId: string;
  quizId: string;
  attemptNumber?: number;
  submittedAt?: string | null;
  attemptsRemaining?: number;
  canRetake?: boolean;
  preview?: boolean;
  onRetakePreview?: () => void;
}

function formatAnswer(
  question: Question,
  answer: string
): string {
  if (!answer.trim()) {
    return "Not answered";
  }

  if (
    question.type === "MULTIPLE_CHOICE"
  ) {
    return (
      question.choices.find(
        (choice) =>
          choice._id === answer
      )?.text || "Unknown answer"
    );
  }

  if (
    question.type === "TRUE_FALSE"
  ) {
    return answer === "true"
      ? "True"
      : "False";
  }

  return answer;
}

function formatCorrectAnswer(
  question: Question
): string {
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return (
        question.choices.find(
          (choice) =>
            choice._id ===
            question.correctChoiceId
        )?.text || ""
      );

    case "TRUE_FALSE":
      return question.correctBoolean ===
        undefined
        ? ""
        : question.correctBoolean
          ? "True"
          : "False";

    case "FILL_IN_BLANK":
      return (
        question.acceptedAnswers || []
      ).join(", ");
  }
}

export default function QuizResults({
  result,
  courseId,
  quizId,
  attemptNumber,
  submittedAt,
  attemptsRemaining,
  canRetake = false,
  preview = false,
  onRetakePreview,
}: QuizResultsProps) {
  const quiz = result.quizSnapshot;

  const percentage =
    result.totalPoints > 0
      ? (
          result.score /
          result.totalPoints
        ) * 100
      : 0;

  const correctCount =
    result.results.filter(
      (answer) => answer.correct
    ).length;

  const incorrectCount =
    result.results.length -
    correctCount;

  const base =
    `/courses/${courseId}/quizzes/${quizId}`;

  return (
    <div id="wd-quiz-results">

      {/* Preview Banner */}

      {preview && (
        <div className="mb-5 rounded border border-yellow-300 bg-yellow-50 p-4 text-yellow-900">
          <strong>Faculty Preview Results</strong>

          <p className="mt-1 text-sm">
            This preview has not been recorded
            as a student attempt.
          </p>
        </div>
      )}

      {/* Result Header */}

      <h1 className="mb-4 text-3xl font-semibold">
        {quiz.title}
      </h1>

      <h2 className="mb-4 text-xl font-semibold">
        Quiz Results
      </h2>

      {/* Score Summary */}

      <div className="mb-6 rounded border border-neutral-300 bg-neutral-50 p-5">

        <div className="grid gap-5 sm:grid-cols-3">

          <div>
            <p className="mb-1 text-sm text-neutral-600">
              Final Score
            </p>

            <p
              id="wd-quiz-final-score"
              className="text-3xl font-bold"
            >
              {result.score}/
              {result.totalPoints}
            </p>

            <p className="text-lg font-medium text-neutral-700">
              {percentage.toFixed(1)}%
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-neutral-600">
              Correct Answers
            </p>

            <p className="flex items-center gap-2 text-2xl font-semibold text-green-700">
              <FaCheckCircle />
              {correctCount}
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-neutral-600">
              Incorrect Answers
            </p>

            <p className="flex items-center gap-2 text-2xl font-semibold text-red-700">
              <FaTimesCircle />
              {incorrectCount}
            </p>
          </div>
        </div>

        {/* Score Progress Bar */}

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-neutral-200">
          <div
            className="h-full rounded-full bg-green-600"
            style={{
              width: `${Math.max(
                0,
                Math.min(100, percentage)
              )}%`,
            }}
          />
        </div>

        {/* Attempt Information */}

        <div className="mt-4 space-y-1 text-sm text-neutral-600">

          {attemptNumber !== undefined && (
            <p>
              <strong>Attempt:</strong>{" "}
              {attemptNumber}
            </p>
          )}

          {submittedAt && (
            <p>
              <strong>Submitted:</strong>{" "}
              {formatDate(submittedAt)}
            </p>
          )}

          {attemptsRemaining !== undefined && (
            <p>
              <strong>
                Attempts Remaining:
              </strong>{" "}
              {attemptsRemaining}
            </p>
          )}
        </div>
      </div>

      {/* Answer Visibility */}

      {!result.showCorrectAnswers && (
        <div className="mb-5 rounded border border-neutral-300 bg-neutral-50 p-3 text-sm">
          Correct answers are not currently
          available for this quiz.
        </div>
      )}

      {/* Individual Question Results */}

      <div className="space-y-5">
        {quiz.questions.map(
          (question, index) => {
            const graded =
              result.results.find(
                (answer) =>
                  answer.questionId ===
                  question._id
              );

            const answer =
              graded?.answer || "";

            const correct =
              graded?.correct === true;

            const correctAnswer =
              result.showCorrectAnswers
                ? formatCorrectAnswer(
                    question
                  )
                : "";

            return (
              <div
                key={question._id}
                className={`wd-question-result overflow-hidden rounded border ${
                  correct
                    ? "border-green-400"
                    : "border-red-400"
                }`}
              >

                {/* Question Header */}

                <div
                  className={`flex flex-wrap items-center gap-3 border-b p-3 ${
                    correct
                      ? "border-green-300 bg-green-50"
                      : "border-red-300 bg-red-50"
                  }`}
                >
                  {correct ? (
                    <FaCheckCircle className="text-xl text-green-600" />
                  ) : (
                    <FaTimesCircle className="text-xl text-red-600" />
                  )}

                  <span className="font-semibold">
                    {question.title ||
                      `Question ${index + 1}`}
                  </span>

                  <span
                    className={`text-sm font-medium ${
                      correct
                        ? "text-green-700"
                        : "text-red-700"
                    }`}
                  >
                    {correct
                      ? "Correct"
                      : "Incorrect"}
                  </span>

                  <span className="ml-auto text-sm font-semibold">
                    {graded?.earnedPoints || 0}/
                    {graded?.possiblePoints ??
                      question.points}{" "}
                    pts
                  </span>
                </div>

                <div className="space-y-4 p-5">

                  {/* Question Text */}

                  <div
                    className="[&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
                    dangerouslySetInnerHTML={{
                      __html: question.question,
                    }}
                  />

                  {/* Submitted Answer */}

                  <div
                    className={`rounded border p-3 ${
                      correct
                        ? "border-green-300 bg-green-50"
                        : "border-red-300 bg-red-50"
                    }`}
                  >
                    <p className="mb-1 text-sm font-semibold">
                      Your Answer
                    </p>

                    <p className="whitespace-pre-wrap">
                      {formatAnswer(
                        question,
                        answer
                      )}
                    </p>
                  </div>

                  {/* Correct Answer */}

                  {result.showCorrectAnswers &&
                    correctAnswer && (
                      <div className="rounded border border-green-300 bg-green-50 p-3">

                        <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-green-700">
                          <FaCheckCircle />
                          Correct Answer
                        </p>

                        <p className="whitespace-pre-wrap">
                          {correctAnswer}
                        </p>
                      </div>
                    )}
                </div>
              </div>
            );
          }
        )}
      </div>

      {/* Result Actions */}

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-neutral-300 pt-5">

        {preview ? (
          <>
            <Link
              href={`${base}/edit?tab=questions`}
              className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
            >
              <FaPencilAlt />
              Edit Quiz
            </Link>

            {onRetakePreview && (
              <button
                type="button"
                onClick={onRetakePreview}
                className="inline-flex items-center gap-2 rounded border border-neutral-300 px-4 py-2"
              >
                <FaRedo />
                Preview Again
              </button>
            )}
          </>
        ) : (
          canRetake && (
            <Link
              href={base}
              className="inline-flex items-center gap-2 rounded bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
            >
              <FaRedo />
              Take Quiz Again
            </Link>
          )
        )}

        <Link
          href={base}
          className="rounded border border-neutral-300 bg-white px-4 py-2 hover:bg-neutral-100"
        >
          Return to Quiz
        </Link>
      </div>
    </div>
  );
}