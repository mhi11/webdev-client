"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import {
  FaClock,
  FaCheckCircle,
  FaLock,
  FaArrowLeft,
  FaArrowRight,
} from "react-icons/fa";

import type {
  Quiz,
  Question,
  StudentAnswer,
} from "./types";

import {
  formatTimeRemaining,
  getQuizPoints,
} from "./utils";

import { getErrorMessage } from "./client";

interface QuizPlayerProps {
  quiz: Quiz;
  initialAnswers?: StudentAnswer[];
  expiresAt?: string | null;
  preview?: boolean;
  attemptNumber?: number;

  onSaveAnswers?: (
    answers: StudentAnswer[]
  ) => Promise<StudentAnswer[]>;

  onSubmit: (
    answers: StudentAnswer[]
  ) => Promise<void>;
}

function QuestionInput({
  question,
  index,
  answer,
  locked,
  disabled,
  onChange,
}: {
  question: Question;
  index: number;
  answer: string;
  locked: boolean;
  disabled: boolean;
  onChange: (answer: string) => void;
}) {
  return (
    <div className="wd-quiz-question overflow-hidden rounded border border-neutral-300">

      {/* Question Header */}

      <div className="flex items-center justify-between gap-3 border-b border-neutral-300 bg-neutral-100 p-3">

        <h3 className="font-semibold">
          {question.title ||
            `Question ${index + 1}`}
        </h3>

        <div className="flex items-center gap-2">
          {locked && (
            <FaLock
              title="Question locked"
              className="text-neutral-500"
            />
          )}

          <span className="text-sm font-semibold">
            {question.points} pts
          </span>
        </div>
      </div>

      <div className="space-y-4 p-5">

        {/* Question Text */}

        <div
          className="[&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-neutral-100 [&_pre]:p-3"
          dangerouslySetInnerHTML={{
            __html: question.question,
          }}
        />

        {/* Multiple Choice */}

        {question.type ===
          "MULTIPLE_CHOICE" && (
          <div className="space-y-2">
            {question.choices.map(
              (choice) => (
                <label
                  key={choice._id}
                  className={`flex cursor-pointer items-center gap-3 rounded border p-3 ${
                    answer === choice._id
                      ? "border-blue-500 bg-blue-50"
                      : "border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`answer-${question._id}`}
                    value={choice._id}
                    checked={
                      answer === choice._id
                    }
                    disabled={
                      disabled || locked
                    }
                    onChange={() =>
                      onChange(choice._id)
                    }
                    className="h-4 w-4 shrink-0 accent-blue-600"
                  />

                  <span className="whitespace-pre-wrap">
                    {choice.text}
                  </span>
                </label>
              )
            )}
          </div>
        )}

        {/* True / False */}

        {question.type ===
          "TRUE_FALSE" && (
          <div className="space-y-2">
            {["true", "false"].map(
              (value) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded border p-3 ${
                    answer === value
                      ? "border-blue-500 bg-blue-50"
                      : "border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`answer-${question._id}`}
                    value={value}
                    checked={answer === value}
                    disabled={
                      disabled || locked
                    }
                    onChange={() =>
                      onChange(value)
                    }
                    className="h-4 w-4 accent-blue-600"
                  />

                  {value === "true"
                    ? "True"
                    : "False"}
                </label>
              )
            )}
          </div>
        )}

        {/* Fill in the Blank */}

        {question.type ===
          "FILL_IN_BLANK" && (
          <div>
            <label
              htmlFor={`answer-${question._id}`}
              className="mb-2 block font-medium"
            >
              Your Answer
            </label>

            <input
              id={`answer-${question._id}`}
              type="text"
              value={answer}
              disabled={
                disabled || locked
              }
              placeholder="Enter your answer"
              onChange={(e) =>
                onChange(e.target.value)
              }
              className="w-full max-w-lg rounded border border-neutral-300 px-3 py-2 disabled:bg-neutral-100"
            />
          </div>
        )}

        {locked && (
          <p className="flex items-center gap-2 text-sm text-neutral-600">
            <FaLock />
            This answer has been locked and
            cannot be changed.
          </p>
        )}
      </div>
    </div>
  );
}

export default function QuizPlayer({
  quiz,
  initialAnswers = [],
  expiresAt = null,
  preview = false,
  attemptNumber,
  onSaveAnswers,
  onSubmit,
}: QuizPlayerProps) {
  const [answers, setAnswers] =
    useState<Record<string, string>>(
      () =>
        Object.fromEntries(
          initialAnswers.map((answer) => [
            answer.questionId,
            answer.answer,
          ])
        )
    );

  const [savedAnswers, setSavedAnswers] =
    useState<Record<string, string>>(
      () =>
        Object.fromEntries(
          initialAnswers.map((answer) => [
            answer.questionId,
            answer.answer,
          ])
        )
    );

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  const [submitted, setSubmitted] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [secondsRemaining, setSecondsRemaining] =
    useState<number | null>(null);

  const busyRef = useRef(false);

  const submittedRef = useRef(false);

  const automaticSubmissionRef =
    useRef(false);

  const answersRef = useRef(answers);

  const savedAnswersRef =
    useRef(savedAnswers);

  const questionCount =
    quiz.questions.length;

  const totalPoints =
    getQuizPoints(quiz);

  const currentQuestion =
    quiz.questions[currentIndex];

  const answeredCount =
    quiz.questions.filter(
      (question) =>
        Boolean(
          answers[question._id]?.trim()
        )
    ).length;

  const expired =
    secondsRemaining !== null &&
    secondsRemaining <= 0;

  const disabled =
    busy || submitted || expired;

  // ==================== ANSWER HELPERS ====================

  const toAnswerArray = (
    values: Record<string, string>
  ): StudentAnswer[] =>
    Object.entries(values).map(
      ([questionId, answer]) => ({
        questionId,
        answer,
      })
    );

  const isLocked = (
    questionId: string
  ) =>
    quiz.lockQuestionsAfterAnswering &&
    Boolean(
      savedAnswers[questionId]?.trim()
    );

  const updateAnswer = (
    questionId: string,
    answer: string
  ) => {
    if (
      busyRef.current ||
      submittedRef.current ||
      expired ||
      isLocked(questionId)
    ) {
      return;
    }

    const updated = {
      ...answersRef.current,
      [questionId]: answer,
    };

    answersRef.current = updated;

    setAnswers(updated);
    setNotice("");
  };

  // ==================== SAVE ANSWERS ====================

  const persistAnswers = async (
    values: Record<string, string>
  ): Promise<boolean> => {
    if (
      busyRef.current ||
      submittedRef.current ||
      expired
    ) {
      return false;
    }

    try {
      busyRef.current = true;

      setBusy(true);
      setError("");
      setNotice("");

      const payload =
        toAnswerArray(values);

      const result =
        onSaveAnswers
          ? await onSaveAnswers(payload)
          : payload;

      const persisted =
        Object.fromEntries(
          result.map((answer) => [
            answer.questionId,
            answer.answer,
          ])
        );

      savedAnswersRef.current = persisted;
      answersRef.current = persisted;

      setSavedAnswers(persisted);
      setAnswers(persisted);

      setNotice("Answers saved.");

      return true;
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to save your answers."
        )
      );

      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const saveCurrentAnswer = async () => {
    if (!currentQuestion) return;

    await persistAnswers(
      answersRef.current
    );
  };

  // ==================== QUESTION NAVIGATION ====================

  const goToQuestion = async (
    nextIndex: number
  ) => {
    if (
      nextIndex < 0 ||
      nextIndex >= questionCount ||
      disabled
    ) {
      return;
    }

    const saved =
      await persistAnswers(
        answersRef.current
      );

    if (saved) {
      setCurrentIndex(nextIndex);
    }
  };

  // ==================== SUBMIT QUIZ ====================

  const submitQuiz = useCallback(
    async (
      automatic = false
    ) => {
      if (
        busyRef.current ||
        submittedRef.current
      ) {
        return;
      }

      if (!automatic) {
        const unanswered =
          quiz.questions.filter(
            (question) =>
              !answersRef.current[
                question._id
              ]?.trim()
          ).length;

        const message =
          unanswered > 0
            ? `You have ${unanswered} unanswered question(s). Submit anyway?`
            : "Submit your quiz? Your answers cannot be changed afterward.";

        if (!window.confirm(message)) {
          return;
        }
      }

      try {
        busyRef.current = true;

        setBusy(true);
        setError("");

        const deadlinePassed =
            secondsRemaining !== null &&
            secondsRemaining <= 0;

        const values =
          deadlinePassed
            ? savedAnswersRef.current
            : answersRef.current;

        await onSubmit(
          toAnswerArray(values)
        );

        submittedRef.current = true;

        setSubmitted(true);
      } catch (err) {
        setError(
          getErrorMessage(
            err,
            "Unable to submit your quiz. Please try again."
          )
        );
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [
        quiz.questions,
        secondsRemaining,
        onSubmit,
    ]
  );

  // ==================== COUNTDOWN TIMER ====================

    useEffect(() => {
        if (!expiresAt || submitted) {
            return;
        }

        const updateTimer = () => {
            const remaining = Math.max(
                0,
                Math.ceil(
                    (
                    new Date(expiresAt).getTime() -
                    Date.now()
                    ) / 1000
                )
            );

            setSecondsRemaining(remaining);
        };

        const initialTimer = window.setTimeout(
            updateTimer,
            0
        );

        const interval = window.setInterval(
            updateTimer,
            1000
        );

        return () => {
            window.clearTimeout(initialTimer);
            window.clearInterval(interval);
        };
    }, [expiresAt, submitted]);

  // ==================== AUTOMATIC SUBMISSION ====================

  useEffect(() => {
    if (
      secondsRemaining !== 0 ||
      busy ||
      submitted ||
      automaticSubmissionRef.current
    ) {
      return;
    }

    automaticSubmissionRef.current = true;

    void submitQuiz(true);
  }, [
    secondsRemaining,
    busy,
    submitted,
    submitQuiz,
  ]);

  if (questionCount === 0) {
    return (
      <p className="rounded border border-neutral-300 p-4">
        This quiz does not contain any questions.
      </p>
    );
  }

  return (
    <div id="wd-quiz-player">

      {/* Preview Notification */}

      {preview && (
        <div className="mb-5 rounded border border-yellow-300 bg-yellow-50 p-4 text-yellow-900">
          <strong>Faculty Preview</strong>

          <p className="mt-1 text-sm">
            You are viewing this quiz as a
            student. Your preview answers and
            score will not be stored.
          </p>
        </div>
      )}

      {/* Quiz Header */}

      <div className="mb-5 border-b border-neutral-300 pb-4">
        <h1 className="mb-3 text-3xl font-semibold">
          {quiz.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">

          <span>
            <strong>Points:</strong>{" "}
            {totalPoints}
          </span>

          <span>
            <strong>Questions:</strong>{" "}
            {questionCount}
          </span>

          {attemptNumber !== undefined && (
            <span>
              <strong>Attempt:</strong>{" "}
              {attemptNumber}
            </span>
          )}
        </div>
      </div>

      {/* Quiz Description */}

      {quiz.description && (
        <div
          className="mb-6 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
          dangerouslySetInnerHTML={{
            __html: quiz.description,
          }}
        />
      )}

      {quiz.lockQuestionsAfterAnswering && (
        <div className="mb-5 rounded border border-neutral-300 bg-neutral-50 p-3 text-sm">
          Answers are locked after saving.
          Review your answer before clicking
          Save Answer, Next or another question.
        </div>
      )}

      {/* Main Quiz Layout */}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">

        {/* Questions */}

        <div className="min-w-0 space-y-5">

          {quiz.oneQuestionAtATime ? (
            <>
              <QuestionInput
                key={currentQuestion._id}
                question={currentQuestion}
                index={currentIndex}
                answer={
                  answers[currentQuestion._id] ||
                  ""
                }
                locked={
                  isLocked(currentQuestion._id)
                }
                disabled={disabled}
                onChange={(answer) =>
                  updateAnswer(
                    currentQuestion._id,
                    answer
                  )
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2">

                <button
                  type="button"
                  disabled={
                    currentIndex === 0 ||
                    disabled
                  }
                  onClick={() =>
                    void goToQuestion(
                      currentIndex - 1
                    )
                  }
                  className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 disabled:opacity-40"
                >
                  <FaArrowLeft />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    void saveCurrentAnswer()
                  }
                  className="rounded border border-neutral-300 px-4 py-2 hover:bg-neutral-100 disabled:opacity-40"
                >
                  Save Answer
                </button>

                <button
                  type="button"
                  disabled={
                    currentIndex ===
                      questionCount - 1 ||
                    disabled
                  }
                  onClick={() =>
                    void goToQuestion(
                      currentIndex + 1
                    )
                  }
                  className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 disabled:opacity-40"
                >
                  Next
                  <FaArrowRight />
                </button>
              </div>

              <p className="text-center text-sm text-neutral-500">
                Question {currentIndex + 1} of{" "}
                {questionCount}
              </p>
            </>
          ) : (
            <>
              {quiz.questions.map(
                (question, index) => (
                  <div
                    key={question._id}
                    id={`question-${question._id}`}
                  >
                    <QuestionInput
                      question={question}
                      index={index}
                      answer={
                        answers[question._id] ||
                        ""
                      }
                      locked={
                        isLocked(question._id)
                      }
                      disabled={disabled}
                      onChange={(answer) =>
                        updateAnswer(
                          question._id,
                          answer
                        )
                      }
                    />
                  </div>
                )
              )}

              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  void persistAnswers(
                    answersRef.current
                  )
                }
                className="rounded border border-neutral-300 px-4 py-2 hover:bg-neutral-100 disabled:opacity-40"
              >
                Save Answers
              </button>
            </>
          )}
        </div>

        {/* Quiz Sidebar */}

        <aside className="rounded border border-neutral-300 p-4 lg:sticky lg:top-4">

          <h2 className="mb-3 font-semibold">
            Questions
          </h2>

          <div className="space-y-1">
            {quiz.questions.map(
              (question, index) => {
                const answered =
                  Boolean(
                    answers[
                      question._id
                    ]?.trim()
                  );

                const selected =
                  quiz.oneQuestionAtATime &&
                  index === currentIndex;

                return (
                  <button
                    key={question._id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (
                        quiz.oneQuestionAtATime
                      ) {
                        void goToQuestion(index);
                      } else {
                        document
                          .getElementById(
                            `question-${question._id}`
                          )
                          ?.scrollIntoView({
                            behavior: "smooth",
                          });
                      }
                    }}
                    className={`flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm ${
                      selected
                        ? "bg-blue-100 font-semibold text-blue-800"
                        : "hover:bg-neutral-100"
                    }`}
                  >
                    {answered ? (
                      <FaCheckCircle className="shrink-0 text-green-600" />
                    ) : (
                      <span className="h-4 w-4 shrink-0 rounded-full border border-neutral-400" />
                    )}

                    Question {index + 1}

                    {isLocked(question._id) && (
                      <FaLock className="ml-auto text-neutral-500" />
                    )}
                  </button>
                );
              }
            )}
          </div>

          <div className="mt-4 border-t border-neutral-200 pt-4">

            <div className="mb-2 flex justify-between text-sm">
              <span>Answered</span>

              <strong>
                {answeredCount}/{questionCount}
              </strong>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-green-600"
                style={{
                  width: `${
                    (
                      answeredCount /
                      questionCount
                    ) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Timer */}

          {secondsRemaining !== null && (
            <div className="mt-4 border-t border-neutral-200 pt-4">

              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <FaClock />
                Time Remaining
              </div>

              <p
                className={`font-mono text-2xl font-semibold ${
                  secondsRemaining <= 60
                    ? "text-red-600"
                    : "text-neutral-800"
                }`}
              >
                {formatTimeRemaining(
                  secondsRemaining
                )}
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Save Notification */}

      {notice && !error && (
        <p
          role="status"
          className="mt-4 text-sm text-green-700"
        >
          {notice}
        </p>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded border border-red-300 bg-red-50 p-3 text-red-800"
        >
          {error}
        </div>
      )}

      {expired && (
        <div className="mt-5 rounded border border-yellow-300 bg-yellow-50 p-3 text-yellow-900">
          Time has expired. Only answers saved
          before the deadline will be graded.
        </div>
      )}

      {/* Submission Controls */}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-300 pt-5">

        <span className="text-sm text-neutral-500">
          {answeredCount} of {questionCount}{" "}
          questions answered
        </span>

        <button
          id="wd-submit-quiz"
          type="button"
          disabled={busy || submitted}
          onClick={() =>
            void submitQuiz(expired)
          }
          className="rounded bg-red-600 px-5 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {submitted
            ? "Submitted"
            : busy
              ? "Processing..."
              : "Submit Quiz"}
        </button>
      </div>
    </div>
  );
}