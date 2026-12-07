
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  FaPlus,
  FaSave,
} from "react-icons/fa";

import RichTextEditor from "./RichTextEditor";
import QuestionEditor from "./QuestionEditor";
import QuizStatus from "./QuizStatus";

import * as client from "./client";

import {
  QUIZ_TYPES,
  ASSIGNMENT_GROUPS,
  type Quiz,
  type Question,
  type QuizType,
  type AssignmentGroup,
  type AnswerVisibility,
} from "./types";

import {
  createQuestion,
  getQuizPoints,
  toDateTimeLocal,
  fromDateTimeLocal,
  htmlHasContent,
} from "./utils";

interface QuizEditorProps {
  initialQuiz: Quiz;
  courseId: string;
  initialTab?: "DETAILS" | "QUESTIONS";
}

const inputClass =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2";

const labelClass =
  "mb-1 block font-semibold";

function CheckboxField({
  label,
  checked,
  onChange,
  id,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  id: string;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) =>
          onChange(e.target.checked)
        }
        className="h-4 w-4 accent-red-600"
      />

      <span>{label}</span>
    </label>
  );
}

export default function QuizEditor({
  initialQuiz,
  courseId,
  initialTab = "DETAILS",
}: QuizEditorProps) {
  const router = useRouter();

  const [quiz, setQuiz] =
    useState<Quiz>(initialQuiz);

  const [tab, setTab] =
    useState<"DETAILS" | "QUESTIONS">(
        initialTab
    );

  const [editingQuestions, setEditingQuestions] =
    useState<string[]>([]);

  const [newQuestions, setNewQuestions] =
    useState<string[]>([]);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const totalPoints = getQuizPoints(quiz);

  const listPath =
    `/courses/${courseId}/quizzes`;

  const detailsPath =
    `${listPath}/${quiz._id}`;

  // ==================== UPDATE QUIZ FIELDS ====================

  const updateField = <K extends keyof Quiz,>(
    field: K,
    value: Quiz[K]
  ) => {
    setQuiz((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ==================== ADD QUESTION ====================

  const addQuestion = () => {
    const question = createQuestion();

    question.title =
      `Question ${quiz.questions.length + 1}`;

    setQuiz((previous) => ({
      ...previous,

      questions: [
        ...previous.questions,
        question,
      ],
    }));

    setNewQuestions((previous) => [
      ...previous,
      question._id,
    ]);

    setEditingQuestions((previous) => [
      ...previous,
      question._id,
    ]);

    setError("");
  };

  // ==================== SAVE QUESTION ====================

  const saveQuestion = (
    question: Question
  ) => {
    setQuiz((previous) => ({
      ...previous,

      questions: previous.questions.map(
        (item) =>
          item._id === question._id
            ? question
            : item
      ),
    }));

    setNewQuestions((previous) =>
      previous.filter(
        (id) => id !== question._id
      )
    );

    setEditingQuestions((previous) =>
      previous.filter(
        (id) => id !== question._id
      )
    );

    setError("");
  };

  // ==================== DELETE QUESTION ====================

  const deleteQuestion = (
    questionId: string
  ) => {
    const isNew =
      newQuestions.includes(questionId);

    if (
      !isNew &&
      !window.confirm(
        "Delete this question?"
      )
    ) {
      return;
    }

    setQuiz((previous) => ({
      ...previous,

      questions: previous.questions.filter(
        (question) =>
          question._id !== questionId
      ),
    }));

    setEditingQuestions((previous) =>
      previous.filter(
        (id) => id !== questionId
      )
    );

    setNewQuestions((previous) =>
      previous.filter(
        (id) => id !== questionId
      )
    );
  };

  const updateQuestionEditing = (
    questionId: string,
    editing: boolean
  ) => {
    setEditingQuestions((previous) => {
      if (editing) {
        return previous.includes(questionId)
          ? previous
          : [...previous, questionId];
      }

      return previous.filter(
        (id) => id !== questionId
      );
    });
  };

  // ==================== SWITCH TABS ====================

  const changeTab = (
    nextTab: "DETAILS" | "QUESTIONS"
  ) => {
    if (
      nextTab === "DETAILS" &&
      editingQuestions.length > 0
    ) {
      setError(
        "Save or cancel the question you are editing before switching tabs."
      );

      return;
    }

    setError("");
    setTab(nextTab);
  };

  // ==================== VALIDATE QUIZ ====================

  const validateQuiz = (
    publishing: boolean
  ): string => {
    if (!quiz.title.trim()) {
      return "Enter a quiz title.";
    }

    if (
      !Number.isFinite(quiz.timeLimit) ||
      quiz.timeLimit < 0
    ) {
      return "Enter a valid time limit.";
    }

    if (
      quiz.multipleAttempts &&
      (
        !Number.isInteger(
          quiz.howManyAttempts
        ) ||
        quiz.howManyAttempts < 1
      )
    ) {
      return "Allowed attempts must be a positive whole number.";
    }

    if (
      quiz.availableDate &&
      quiz.untilDate &&
      new Date(quiz.untilDate).getTime() <
        new Date(
          quiz.availableDate
        ).getTime()
    ) {
      return "The Until date cannot be before the Available From date.";
    }

    if (editingQuestions.length > 0) {
      return "Save or cancel all question edits before saving the quiz.";
    }

    if (publishing || quiz.published) {
      if (quiz.questions.length === 0) {
        return "Add at least one question before publishing.";
      }

      for (const question of quiz.questions) {
        if (
          !htmlHasContent(
            question.question
          )
        ) {
          return `${question.title} requires question text.`;
        }

        if (
          question.type ===
          "MULTIPLE_CHOICE"
        ) {
          if (
            question.choices.length < 2 ||
            question.choices.some(
              (choice) =>
                !choice.text.trim()
            ) ||
            !question.choices.some(
              (choice) =>
                choice._id ===
                question.correctChoiceId
            )
          ) {
            return `${question.title} requires valid answer choices and a correct answer.`;
          }
        }

        if (
          question.type ===
            "FILL_IN_BLANK" &&
          !question.acceptedAnswers?.some(
            (answer) => answer.trim()
          )
        ) {
          return `${question.title} requires at least one accepted answer.`;
        }
      }
    }

    return "";
  };

  // ==================== SAVE QUIZ ====================

  const saveQuiz = async (
    publish = false
  ) => {
    if (busy) return;

    const validationError =
      validateQuiz(publish);

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setBusy(true);
      setError("");

      const updatedQuiz: Quiz = {
        ...quiz,

        title: quiz.title.trim(),

        published:
          publish || quiz.published,

        howManyAttempts:
          quiz.multipleAttempts
            ? quiz.howManyAttempts
            : 1,
      };

      await client.updateQuiz(
        quiz._id,
        updatedQuiz
      );

      router.push(
        publish
          ? listPath
          : detailsPath
      );
    } catch (err) {
      setError(
        client.getErrorMessage(
          err,
          "Unable to save quiz."
        )
      );
    } finally {
      setBusy(false);
    }
  };

  // ==================== CANCEL QUIZ ====================

  const cancelQuiz = () => {
    const hasChanges =
      JSON.stringify(quiz) !==
        JSON.stringify(initialQuiz) ||
      editingQuestions.length > 0;

    if (
      hasChanges &&
      !window.confirm(
        "Discard your unsaved quiz changes?"
      )
    ) {
      return;
    }

    router.push(listPath);
  };

  return (
    <div id="wd-quiz-editor">

      {/* Editor Header */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-300 pb-4">

        <h1 className="text-2xl font-semibold">
          Edit Quiz
        </h1>

        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold">
            Points: {totalPoints}
          </span>

          <QuizStatus
            published={quiz.published}
            showLabel
          />
        </div>
      </div>

      {/* Navigation Tabs */}

      <div
        role="tablist"
        aria-label="Quiz editor"
        className="mb-6 flex border-b border-neutral-300"
      >
        <button
          id="wd-quiz-details-tab"
          type="button"
          role="tab"
          aria-selected={
            tab === "DETAILS"
          }
          aria-controls="wd-quiz-details-panel"
          onClick={() =>
            changeTab("DETAILS")
          }
          className={`border-b-2 px-5 py-3 font-medium ${
            tab === "DETAILS"
              ? "border-red-600 text-red-700"
              : "border-transparent text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          Details
        </button>

        <button
          id="wd-quiz-questions-tab"
          type="button"
          role="tab"
          aria-selected={
            tab === "QUESTIONS"
          }
          aria-controls="wd-quiz-questions-panel"
          onClick={() =>
            changeTab("QUESTIONS")
          }
          className={`border-b-2 px-5 py-3 font-medium ${
            tab === "QUESTIONS"
              ? "border-red-600 text-red-700"
              : "border-transparent text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          Questions
        </button>
      </div>

      {/* ==================== DETAILS TAB ==================== */}

      {tab === "DETAILS" && (
        <div
          id="wd-quiz-details-panel"
          role="tabpanel"
          aria-labelledby="wd-quiz-details-tab"
          className="max-w-4xl space-y-6"
        >

          {/* Title */}

          <div>
            <label
              htmlFor="wd-quiz-title"
              className={labelClass}
            >
              Title
            </label>

            <input
              id="wd-quiz-title"
              type="text"
              value={quiz.title}
              onChange={(e) =>
                updateField(
                  "title",
                  e.target.value
                )
              }
              className={inputClass}
            />
          </div>

          {/* Description */}

          <div>
            <p className={labelClass}>
              Description
            </p>

            <RichTextEditor
              label="Quiz description"
              value={quiz.description}
              minHeight={180}
              onChange={(value) =>
                updateField(
                  "description",
                  value
                )
              }
            />
          </div>

          {/* Quiz Type */}

          <div className="grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center">
            <label
              htmlFor="wd-quiz-type"
              className="font-semibold sm:text-right"
            >
              Quiz Type
            </label>

            <select
              id="wd-quiz-type"
              value={quiz.quizType}
              onChange={(e) =>
                updateField(
                  "quizType",
                  e.target.value as QuizType
                )
              }
              className={`${inputClass} max-w-md`}
            >
              {QUIZ_TYPES.map((type) => (
                <option
                  key={type}
                  value={type}
                >
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Points */}

          <div className="grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center">
            <span className="font-semibold sm:text-right">
              Points
            </span>

            <span className="font-medium">
              {totalPoints}
            </span>
          </div>

          {/* Assignment Group */}

          <div className="grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center">
            <label
              htmlFor="wd-assignment-group"
              className="font-semibold sm:text-right"
            >
              Assignment Group
            </label>

            <select
              id="wd-assignment-group"
              value={quiz.assignmentGroup}
              onChange={(e) =>
                updateField(
                  "assignmentGroup",
                  e.target.value as AssignmentGroup
                )
              }
              className={`${inputClass} max-w-md`}
            >
              {ASSIGNMENT_GROUPS.map(
                (group) => (
                  <option
                    key={group}
                    value={group}
                  >
                    {group}
                  </option>
                )
              )}
            </select>
          </div>

          {/* ==================== QUIZ OPTIONS ==================== */}

          <div className="grid gap-3 sm:grid-cols-[180px_1fr]">

            <h2 className="font-semibold sm:text-right">
              Options
            </h2>

            <div className="space-y-5">

              {/* Shuffle Answers */}

              <CheckboxField
                id="wd-shuffle-answers"
                label="Shuffle Answers"
                checked={quiz.shuffleAnswers}
                onChange={(checked) =>
                  updateField(
                    "shuffleAnswers",
                    checked
                  )
                }
              />

              {/* Time Limit */}

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="wd-time-limit"
                    className="font-medium"
                  >
                    Time Limit
                  </label>

                  <input
                    id="wd-time-limit"
                    type="number"
                    min={0}
                    step={1}
                    value={quiz.timeLimit}
                    onChange={(e) =>
                      updateField(
                        "timeLimit",
                        Number(e.target.value)
                      )
                    }
                    className="w-24 rounded border border-neutral-300 px-3 py-2"
                  />

                  <span>Minutes</span>
                </div>

                <p className="mt-1 text-sm text-neutral-500">
                  Enter 0 for no time limit.
                </p>
              </div>

              {/* Multiple Attempts */}

              <div>
                <CheckboxField
                  id="wd-multiple-attempts"
                  label="Allow Multiple Attempts"
                  checked={quiz.multipleAttempts}
                  onChange={(checked) =>
                    updateField(
                      "multipleAttempts",
                      checked
                    )
                  }
                />

                {quiz.multipleAttempts && (
                  <div className="ml-7 mt-3 flex flex-wrap items-center gap-3">

                    <label
                      htmlFor="wd-how-many-attempts"
                      className="text-sm font-medium"
                    >
                      How Many Attempts
                    </label>

                    <input
                      id="wd-how-many-attempts"
                      type="number"
                      min={1}
                      step={1}
                      value={quiz.howManyAttempts}
                      onChange={(e) =>
                        updateField(
                          "howManyAttempts",
                          Number(e.target.value)
                        )
                      }
                      className="w-24 rounded border border-neutral-300 px-3 py-2"
                    />
                  </div>
                )}
              </div>

              {/* Correct Answers */}

              <div>
                <CheckboxField
                  id="wd-show-correct-answers"
                  label="Show Correct Answers"
                  checked={quiz.showCorrectAnswers}
                  onChange={(checked) =>
                    updateField(
                      "showCorrectAnswers",
                      checked
                    )
                  }
                />

                {quiz.showCorrectAnswers && (
                  <div className="ml-7 mt-3 max-w-sm">

                    <label
                      htmlFor="wd-answer-visibility"
                      className="mb-1 block text-sm font-medium"
                    >
                      When to Show Correct Answers
                    </label>

                    <select
                      id="wd-answer-visibility"
                      value={quiz.answerVisibility}
                      onChange={(e) =>
                        updateField(
                          "answerVisibility",
                          e.target.value as AnswerVisibility
                        )
                      }
                      className={inputClass}
                    >
                      <option value="IMMEDIATELY">
                        Immediately After Submission
                      </option>

                      <option value="AFTER_DUE_DATE">
                        After Due Date
                      </option>

                      <option value="NEVER">
                        Never
                      </option>
                    </select>
                  </div>
                )}
              </div>

              {/* Access Code */}

              <div className="max-w-md">
                <label
                  htmlFor="wd-quiz-access-code"
                  className={labelClass}
                >
                  Access Code
                </label>

                <input
                  id="wd-quiz-access-code"
                  type="text"
                  value={quiz.accessCode || ""}
                  onChange={(e) =>
                    updateField(
                      "accessCode",
                      e.target.value
                    )
                  }
                  placeholder="No access code required"
                  className={inputClass}
                />

                <p className="mt-1 text-sm text-neutral-500">
                  Leave blank to allow access
                  without a code.
                </p>
              </div>

              {/* Question Navigation */}

              <CheckboxField
                id="wd-one-question-at-a-time"
                label="Show One Question at a Time"
                checked={quiz.oneQuestionAtATime}
                onChange={(checked) =>
                  updateField(
                    "oneQuestionAtATime",
                    checked
                  )
                }
              />

              {/* Webcam */}

              <CheckboxField
                id="wd-webcam-required"
                label="Webcam Required"
                checked={quiz.webcamRequired}
                onChange={(checked) =>
                  updateField(
                    "webcamRequired",
                    checked
                  )
                }
              />

              {/* Question Locking */}

              <CheckboxField
                id="wd-lock-questions"
                label="Lock Questions After Answering"
                checked={
                  quiz.lockQuestionsAfterAnswering
                }
                onChange={(checked) =>
                  updateField(
                    "lockQuestionsAfterAnswering",
                    checked
                  )
                }
              />
            </div>
          </div>

          {/* ==================== DATES ==================== */}

          <div className="grid gap-3 sm:grid-cols-[180px_1fr]">

            <h2 className="font-semibold sm:text-right">
              Dates
            </h2>

            <div className="max-w-xl space-y-4 rounded border border-neutral-300 p-4">

              <div>
                <label
                  htmlFor="wd-quiz-due-date"
                  className={labelClass}
                >
                  Due
                </label>

                <input
                  id="wd-quiz-due-date"
                  type="datetime-local"
                  value={toDateTimeLocal(
                    quiz.dueDate
                  )}
                  onChange={(e) =>
                    updateField(
                      "dueDate",
                      fromDateTimeLocal(
                        e.target.value
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="wd-quiz-available-date"
                  className={labelClass}
                >
                  Available From
                </label>

                <input
                  id="wd-quiz-available-date"
                  type="datetime-local"
                  value={toDateTimeLocal(
                    quiz.availableDate
                  )}
                  onChange={(e) =>
                    updateField(
                      "availableDate",
                      fromDateTimeLocal(
                        e.target.value
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="wd-quiz-until-date"
                  className={labelClass}
                >
                  Until
                </label>

                <input
                  id="wd-quiz-until-date"
                  type="datetime-local"
                  value={toDateTimeLocal(
                    quiz.untilDate
                  )}
                  onChange={(e) =>
                    updateField(
                      "untilDate",
                      fromDateTimeLocal(
                        e.target.value
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== QUESTIONS TAB ==================== */}

      {tab === "QUESTIONS" && (
        <div
          id="wd-quiz-questions-panel"
          role="tabpanel"
          aria-labelledby="wd-quiz-questions-tab"
        >

          <div className="mb-4 flex items-center justify-between">

            <h2 className="text-xl font-semibold">
              Questions
            </h2>

            <span className="font-semibold">
              Total Points: {totalPoints}
            </span>
          </div>

          {quiz.questions.length === 0 ? (
            <div className="mb-5 rounded border border-neutral-300 bg-neutral-50 p-6 text-center text-neutral-600">
              No questions yet. Click New Question
              to add your first question.
            </div>
          ) : (
            quiz.questions.map(
              (question, index) => (
                <QuestionEditor
                  key={question._id}
                  question={question}
                  index={index}
                  initiallyEditing={
                    newQuestions.includes(
                      question._id
                    )
                  }
                  onSave={saveQuestion}
                  onDelete={() =>
                    deleteQuestion(
                      question._id
                    )
                  }
                  onEditingChange={
                    (editing) =>
                      updateQuestionEditing(
                        question._id,
                        editing
                      )
                  }
                />
              )
            )
          )}

          <div className="mb-6 flex justify-center">
            <button
              id="wd-new-question"
              type="button"
              onClick={addQuestion}
              className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 font-medium hover:bg-neutral-200"
            >
              <FaPlus />
              New Question
            </button>
          </div>
        </div>
      )}

      {/* ==================== ERROR MESSAGE ==================== */}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded border border-red-300 bg-red-50 p-3 text-red-800"
        >
          {error}
        </div>
      )}

      {/* ==================== EDITOR ACTIONS ==================== */}

      <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-neutral-300 pt-5">

        <button
          id="wd-cancel-quiz"
          type="button"
          disabled={busy}
          onClick={cancelQuiz}
          className="rounded border border-neutral-300 bg-white px-5 py-2 font-medium hover:bg-neutral-100"
        >
          Cancel
        </button>

        <button
          id="wd-save-publish-quiz"
          type="button"
          disabled={busy}
          onClick={() =>
            void saveQuiz(true)
          }
          className="rounded border border-neutral-300 bg-neutral-100 px-5 py-2 font-medium hover:bg-neutral-200 disabled:opacity-50"
        >
          Save and Publish
        </button>

        <button
          id="wd-save-quiz"
          type="button"
          disabled={busy}
          onClick={() =>
            void saveQuiz(false)
          }
          className="inline-flex items-center gap-2 rounded bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          <FaSave />

          {busy
            ? "Saving..."
            : "Save"}
        </button>
      </div>
    </div>
  );
}
