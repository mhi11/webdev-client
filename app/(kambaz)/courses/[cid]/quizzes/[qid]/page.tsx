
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
  FaPencilAlt,
  FaEye,
} from "react-icons/fa";

import {
  useAccountContext,
} from "../../../../account/AccountContext";

import * as client from "../client";

import type {
  Quiz,
  AttemptInformation,
} from "../types";

import {
  availabilityLabel,
  formatDate,
  getQuizPoints,
  isFacultyRole,
} from "../utils";

import QuizStatus from "../QuizStatus";

export default function QuizDetails() {
  const { cid, qid } = useParams<{
    cid: string;
    qid: string;
  }>();

  const router = useRouter();

  const { currentUser } =
    useAccountContext();

  const canEdit = isFacultyRole(
    currentUser?.role
  );

  const [quiz, setQuiz] =
    useState<Quiz | null>(null);

  const [attempts, setAttempts] =
    useState<AttemptInformation | null>(
      null
    );

  const [accessCode, setAccessCode] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const base =
    `/courses/${cid}/quizzes/${qid}`;

  // ==================== LOAD QUIZ ====================

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;

      setLoading(true);
      setError("");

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
        }

        if (
          currentUser?.role === "STUDENT"
        ) {
          const info =
            await client.findMyAttempts(qid);

          if (!cancelled) {
            setAttempts(info);
          }
        } else if (!cancelled) {
          setAttempts(null);
        }
      } catch (err) {
        if (!cancelled) {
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
    currentUser?._id,
    currentUser?.role,
  ]);

  // ==================== PUBLISH ====================

  const togglePublished = async () => {
    if (!quiz || !canEdit || busy) {
      return;
    }

    try {
      setBusy(true);
      setError("");

      const updated =
        await client.setPublished(
          quiz._id,
          !quiz.published
        );

      setQuiz(updated);
    } catch (err) {
      setError(
        client.getErrorMessage(
          err,
          "Unable to change publishing status."
        )
      );
    } finally {
      setBusy(false);
    }
  };

  // ==================== START QUIZ ====================

  const takeQuiz = async () => {
    if (!quiz || busy) return;

    if (attempts?.activeAttempt) {
      router.push(`${base}/take`);
      return;
    }

    try {
      setBusy(true);
      setError("");

      await client.startAttempt(
        quiz._id,
        accessCode
      );

      router.push(`${base}/take`);
    } catch (err) {
      setError(
        client.getErrorMessage(
          err,
          "Unable to start quiz."
        )
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <p className="p-4 text-neutral-500">
        Loading quiz...
      </p>
    );
  }

  if (!quiz) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-red-700">
          {error || "Quiz not found."}
        </p>

        <Link
          href={`/courses/${cid}/quizzes`}
          className="text-blue-600 underline"
        >
          Return to Quizzes
        </Link>
      </div>
    );
  }

  const yesNo = (value: boolean) =>
    value ? "Yes" : "No";

  const answerVisibility =
    !quiz.showCorrectAnswers
      ? "Never"
      : quiz.answerVisibility === "IMMEDIATELY"
        ? "Immediately"
        : quiz.answerVisibility === "AFTER_DUE_DATE"
          ? "After due date"
          : "Never";

  const facultyProperties = [
    {
      label: "Quiz Type",
      value: quiz.quizType,
    },
    {
      label: "Points",
      value: getQuizPoints(quiz),
    },
    {
      label: "Assignment Group",
      value: quiz.assignmentGroup,
    },
    {
      label: "Shuffle Answers",
      value: yesNo(quiz.shuffleAnswers),
    },
    {
      label: "Time Limit",
      value:
        quiz.timeLimit > 0
          ? `${quiz.timeLimit} Minutes`
          : "No time limit",
    },
    {
      label: "Multiple Attempts",
      value: yesNo(quiz.multipleAttempts),
    },
    {
      label: "How Many Attempts",
      value: quiz.multipleAttempts
        ? quiz.howManyAttempts
        : 1,
    },
    {
      label: "Show Correct Answers",
      value: answerVisibility,
    },
    {
      label: "Access Code",
      value: quiz.accessCode || "None",
    },
    {
      label: "One Question at a Time",
      value: yesNo(
        quiz.oneQuestionAtATime
      ),
    },
    {
      label: "Webcam Required",
      value: yesNo(
        quiz.webcamRequired
      ),
    },
    {
      label: "Lock Questions After Answering",
      value: yesNo(
        quiz.lockQuestionsAfterAnswering
      ),
    },
  ];

  return (
    <div id="wd-quiz-details">

      <Link
        href={`/courses/${cid}/quizzes`}
        className="mb-4 inline-block text-blue-600 hover:underline"
      >
        ← Quizzes
      </Link>

      {/* Faculty Toolbar */}

      {canEdit && (
        <div className="mb-5 flex flex-wrap items-center justify-end gap-2 border-b border-neutral-300 pb-4">

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void togglePublished()
            }
            className={`inline-flex items-center gap-2 rounded border px-4 py-2 font-medium disabled:opacity-50 ${
              quiz.published
                ? "border-green-600 bg-green-600 text-white"
                : "border-neutral-300 bg-white text-neutral-700"
            }`}
          >
            {quiz.published
              ? "Published"
              : "Publish"}
          </button>

          <Link
            id="wd-preview-quiz"
            href={`${base}/preview`}
            className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
          >
            <FaEye />
            Preview
          </Link>

          <Link
            id="wd-edit-quiz"
            href={`${base}/edit`}
            className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
          >
            <FaPencilAlt />
            Edit
          </Link>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-800"
        >
          {error}
        </div>
      )}

      {/* Quiz Title and Description */}

      <div className="mb-4 flex items-center gap-3">
        <h1 className="text-3xl font-semibold">
          {quiz.title}
        </h1>

        {canEdit && (
          <QuizStatus
            published={quiz.published}
          />
        )}
      </div>

      <div
        className="mb-6"
        dangerouslySetInnerHTML={{
          __html: quiz.description,
        }}
      />

      {/* Faculty Properties */}

      {canEdit ? (
        <>
          <dl className="mb-6 grid max-w-2xl grid-cols-[minmax(130px,220px)_1fr] gap-x-5 gap-y-3">
            {facultyProperties.map(
              (property) => (
                <div
                  key={property.label}
                  className="contents"
                >
                  <dt className="font-semibold sm:text-right">
                    {property.label}
                  </dt>

                  <dd>{property.value}</dd>
                </div>
              )
            )}
          </dl>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-300">
                  <th className="p-3">
                    Due
                  </th>

                  <th className="p-3">
                    Available From
                  </th>

                  <th className="p-3">
                    Until
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr className="border-b border-neutral-300">
                  <td className="p-3">
                    {formatDate(
                      quiz.dueDate
                    )}
                  </td>

                  <td className="p-3">
                    {formatDate(
                      quiz.availableDate
                    )}
                  </td>

                  <td className="p-3">
                    {formatDate(
                      quiz.untilDate
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>

          {/* Student Information */}

          <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 border-y border-neutral-300 py-4 text-sm">
            <span>
              <strong>Due:</strong>{" "}
              {formatDate(quiz.dueDate)}
            </span>

            <span>
              <strong>Points:</strong>{" "}
              {getQuizPoints(quiz)}
            </span>

            <span>
              <strong>Questions:</strong>{" "}
              {quiz.questions.length}
            </span>

            <span>
              <strong>Time Limit:</strong>{" "}
              {quiz.timeLimit > 0
                ? `${quiz.timeLimit} minutes`
                : "None"}
            </span>

            <span>
              <strong>Availability:</strong>{" "}
              {availabilityLabel(quiz)}
            </span>
          </div>

          {attempts && (
            <div className="space-y-4">

              <div className="text-sm">
                <p>
                  <strong>
                    Allowed Attempts:
                  </strong>{" "}
                  {attempts.attemptLimit}
                </p>

                <p>
                  <strong>
                    Attempts Used:
                  </strong>{" "}
                  {attempts.attemptsUsed}
                </p>

                <p>
                  <strong>
                    Attempts Remaining:
                  </strong>{" "}
                  {attempts.attemptsRemaining}
                </p>
              </div>

              {/* Latest Attempt */}

              {attempts.latestAttempt && (
                <div className="max-w-lg rounded border border-neutral-300 bg-neutral-50 p-4">
                  <h2 className="mb-2 text-lg font-semibold">
                    Latest Attempt
                  </h2>

                  <p>
                    Attempt{" "}
                    {
                      attempts.latestAttempt
                        .attemptNumber
                    }
                  </p>

                  <p>
                    Score:{" "}
                    <strong>
                      {
                        attempts.latestAttempt
                          .score
                      }
                      /
                      {
                        attempts.latestAttempt
                          .totalPoints
                      }
                    </strong>
                  </p>

                  <p className="text-sm text-neutral-600">
                    Submitted{" "}
                    {formatDate(
                      attempts.latestAttempt
                        .submittedAt
                    )}
                  </p>

                  <Link
                    href={`${base}/results`}
                    className="mt-3 inline-block rounded border border-neutral-300 bg-white px-4 py-2 hover:bg-neutral-100"
                  >
                    View Results
                  </Link>
                </div>
              )}

              {/* Access Code */}

              {attempts.canStart &&
                quiz.requiresAccessCode && (
                  <div className="max-w-sm">
                    <label
                      htmlFor="wd-access-code"
                      className="mb-1 block font-semibold"
                    >
                      Access Code
                    </label>

                    <input
                      id="wd-access-code"
                      type="password"
                      value={accessCode}
                      onChange={(e) =>
                        setAccessCode(
                          e.target.value
                        )
                      }
                      className="w-full rounded border border-neutral-300 p-2"
                    />
                  </div>
                )}

              {/* Start or Resume */}

              {(attempts.canStart ||
                attempts.activeAttempt) && (
                <button
                  id="wd-take-quiz"
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void takeQuiz()
                  }
                  className="rounded bg-red-600 px-5 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {busy
                    ? "Loading..."
                    : attempts.activeAttempt
                      ? "Resume Quiz"
                      : attempts.latestAttempt
                        ? "Take Quiz Again"
                        : "Take the Quiz"}
                </button>
              )}

              {!attempts.canStart &&
                !attempts.activeAttempt && (
                  <p className="font-medium text-neutral-600">
                    {attempts.attemptsRemaining === 0
                      ? "You have used all available attempts."
                      : "This quiz is not currently available."}
                  </p>
                )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
