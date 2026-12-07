
"use client";

import { useState } from "react";

import {
  FaPencilAlt,
  FaTrash,
  FaPlus,
  FaCheckCircle,
} from "react-icons/fa";

import RichTextEditor from "./RichTextEditor";

import {
  QUESTION_TYPES,
  type Question,
  type QuestionType,
} from "./types";

import {
  createId,
  htmlHasContent,
  questionTypeLabel,
} from "./utils";

interface QuestionEditorProps {
  question: Question;
  index: number;
  initiallyEditing?: boolean;
  onSave: (question: Question) => void;
  onDelete: () => void;
  onEditingChange: (editing: boolean) => void;
}

const inputClass =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2";

const labelClass =
  "mb-1 block text-sm font-semibold";

export default function QuestionEditor({
  question,
  index,
  initiallyEditing = false,
  onSave,
  onDelete,
  onEditingChange,
}: QuestionEditorProps) {
  const [editing, setEditing] =
    useState(initiallyEditing);

  const [draft, setDraft] =
    useState<Question>(question);

  const [error, setError] =
    useState("");

  // ==================== EDITING HELPERS ====================

  const updateField = <K extends keyof Question,>(
    field: K,
    value: Question[K]
  ) => {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const beginEditing = () => {
    setDraft(question);
    setError("");
    setEditing(true);
    onEditingChange(true);
  };

  const cancelEditing = () => {
    if (initiallyEditing) {
      onDelete();
      return;
    }

    setDraft(question);
    setError("");
    setEditing(false);
    onEditingChange(false);
  };

  // ==================== QUESTION TYPE ====================

  const changeType = (
    type: QuestionType
  ) => {
    setDraft((previous) => ({
      ...previous,
      type,
    }));

    setError("");
  };

  // ==================== MULTIPLE CHOICE ====================

  const addChoice = () => {
    setDraft((previous) => ({
      ...previous,

      choices: [
        ...previous.choices,
        {
          _id: createId(),
          text: "",
        },
      ],
    }));
  };

  const updateChoice = (
    choiceId: string,
    text: string
  ) => {
    setDraft((previous) => ({
      ...previous,

      choices: previous.choices.map(
        (choice) =>
          choice._id === choiceId
            ? {
                ...choice,
                text,
              }
            : choice
      ),
    }));
  };

  const removeChoice = (
    choiceId: string
  ) => {
    if (draft.choices.length <= 2) {
      return;
    }

    setDraft((previous) => {
      const choices =
        previous.choices.filter(
          (choice) =>
            choice._id !== choiceId
        );

      return {
        ...previous,
        choices,

        correctChoiceId:
          previous.correctChoiceId ===
          choiceId
            ? choices[0]?._id || ""
            : previous.correctChoiceId,
      };
    });
  };

  // ==================== FILL IN THE BLANK ====================

  const addAcceptedAnswer = () => {
    setDraft((previous) => ({
      ...previous,

      acceptedAnswers: [
        ...(previous.acceptedAnswers || []),
        "",
      ],
    }));
  };

  const updateAcceptedAnswer = (
    answerIndex: number,
    value: string
  ) => {
    setDraft((previous) => ({
      ...previous,

      acceptedAnswers: (
        previous.acceptedAnswers || []
      ).map((answer, i) =>
        i === answerIndex
          ? value
          : answer
      ),
    }));
  };

  const removeAcceptedAnswer = (
    answerIndex: number
  ) => {
    setDraft((previous) => ({
      ...previous,

      acceptedAnswers: (
        previous.acceptedAnswers || []
      ).filter(
        (_, i) => i !== answerIndex
      ),
    }));
  };

  // ==================== VALIDATION ====================

  const validateQuestion = (): string => {
    if (!draft.title.trim()) {
      return "Enter a question title.";
    }

    if (
      !Number.isFinite(draft.points) ||
      draft.points < 0
    ) {
      return "Enter a valid point value.";
    }

    if (
      !htmlHasContent(draft.question)
    ) {
      return "Enter the question text.";
    }

    if (
      draft.type === "MULTIPLE_CHOICE"
    ) {
      if (draft.choices.length < 2) {
        return "Add at least two answer choices.";
      }

      if (
        draft.choices.some(
          (choice) =>
            !choice.text.trim()
        )
      ) {
        return "All answer choices must contain text.";
      }

      if (
        !draft.choices.some(
          (choice) =>
            choice._id ===
            draft.correctChoiceId
        )
      ) {
        return "Select the correct answer.";
      }
    }

    if (
      draft.type === "FILL_IN_BLANK"
    ) {
      if (
        !(draft.acceptedAnswers || [])
          .some((answer) => answer.trim())
      ) {
        return "Add at least one accepted answer.";
      }
    }

    return "";
  };

  // ==================== SAVE QUESTION ====================

  const saveQuestion = () => {
    const validationError =
      validateQuestion();

    if (validationError) {
      setError(validationError);
      return;
    }

    const savedQuestion: Question = {
      ...draft,

      title: draft.title.trim(),

      acceptedAnswers: (
        draft.acceptedAnswers || []
      )
        .map((answer) =>
          answer.trim()
        )
        .filter(Boolean),
    };

    onSave(savedQuestion);

    setDraft(savedQuestion);
    setError("");
    setEditing(false);
    onEditingChange(false);
  };

  // ==================== QUESTION PREVIEW ====================

  if (!editing) {
    return (
      <div className="wd-question mb-5 overflow-hidden rounded border border-neutral-300">

        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-300 bg-neutral-100 p-3">

          <span className="font-semibold">
            {question.title}
          </span>

          <span className="text-sm text-neutral-500">
            {questionTypeLabel(
              question.type
            )}
          </span>

          <span className="ml-auto text-sm font-semibold">
            {question.points} pts
          </span>

          <button
            type="button"
            aria-label={`Edit ${question.title}`}
            title="Edit question"
            onClick={beginEditing}
            className="rounded p-2 hover:bg-neutral-200"
          >
            <FaPencilAlt />
          </button>

          <button
            type="button"
            aria-label={`Delete ${question.title}`}
            title="Delete question"
            onClick={onDelete}
            className="rounded p-2 text-red-600 hover:bg-red-100"
          >
            <FaTrash />
          </button>
        </div>

        <div className="space-y-4 p-4">

          <div
            dangerouslySetInnerHTML={{
              __html: question.question,
            }}
          />

          {/* Multiple Choice Preview */}

          {question.type ===
            "MULTIPLE_CHOICE" && (
            <div className="space-y-2">
              {question.choices.map(
                (choice) => {
                  const correct =
                    choice._id ===
                    question.correctChoiceId;

                  return (
                    <div
                      key={choice._id}
                      className={`flex items-center gap-3 rounded border p-3 ${
                        correct
                          ? "border-green-300 bg-green-50"
                          : "border-neutral-200"
                      }`}
                    >
                      {correct ? (
                        <FaCheckCircle className="shrink-0 text-green-600" />
                      ) : (
                        <span className="h-4 w-4 shrink-0 rounded-full border border-neutral-400" />
                      )}

                      <span className="whitespace-pre-wrap">
                        {choice.text}
                      </span>

                      {correct && (
                        <span className="ml-auto text-sm font-medium text-green-700">
                          Correct Answer
                        </span>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          )}

          {/* True/False Preview */}

          {question.type ===
            "TRUE_FALSE" && (
            <div className="space-y-2">
              {[true, false].map(
                (value) => {
                  const correct =
                    value ===
                    question.correctBoolean;

                  return (
                    <div
                      key={String(value)}
                      className={`flex items-center gap-3 rounded border p-3 ${
                        correct
                          ? "border-green-300 bg-green-50"
                          : "border-neutral-200"
                      }`}
                    >
                      {correct ? (
                        <FaCheckCircle className="text-green-600" />
                      ) : (
                        <span className="h-4 w-4 rounded-full border border-neutral-400" />
                      )}

                      {value
                        ? "True"
                        : "False"}

                      {correct && (
                        <span className="ml-auto text-sm font-medium text-green-700">
                          Correct Answer
                        </span>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          )}

          {/* Fill in the Blank Preview */}

          {question.type ===
            "FILL_IN_BLANK" && (
            <div>
              <p className="mb-2 text-sm font-semibold">
                Accepted Answers
              </p>

              <div className="space-y-2">
                {(
                  question.acceptedAnswers ||
                  []
                ).map((answer, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded border border-green-300 bg-green-50 p-3"
                  >
                    <FaCheckCircle className="text-green-600" />
                    {answer}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== QUESTION EDIT MODE ====================

  return (
    <div className="wd-question mb-5 overflow-hidden rounded border border-neutral-400">

      <div className="border-b border-neutral-300 bg-neutral-100 p-3 font-semibold">
        Editing Question {index + 1}
      </div>

      <div className="space-y-5 p-4">

        {/* Question Metadata */}

        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_100px]">

          <div>
            <label
              htmlFor={`${draft._id}-title`}
              className={labelClass}
            >
              Title
            </label>

            <input
              id={`${draft._id}-title`}
              type="text"
              value={draft.title}
              onChange={(e) =>
                updateField(
                  "title",
                  e.target.value
                )
              }
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`${draft._id}-type`}
              className={labelClass}
            >
              Question Type
            </label>

            <select
              id={`${draft._id}-type`}
              value={draft.type}
              onChange={(e) =>
                changeType(
                  e.target.value as QuestionType
                )
              }
              className={inputClass}
            >
              {QUESTION_TYPES.map(
                (type) => (
                  <option
                    key={type.value}
                    value={type.value}
                  >
                    {type.label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${draft._id}-points`}
              className={labelClass}
            >
              Points
            </label>

            <input
              id={`${draft._id}-points`}
              type="number"
              min={0}
              step="any"
              value={draft.points}
              onChange={(e) =>
                updateField(
                  "points",
                  Number(e.target.value)
                )
              }
              className={inputClass}
            />
          </div>
        </div>

        {/* Question Text */}

        <div>
          <p className={labelClass}>
            Question
          </p>

          <RichTextEditor
            label="Question text"
            minHeight={120}
            value={draft.question}
            onChange={(value) =>
              updateField(
                "question",
                value
              )
            }
          />
        </div>

        {/* ==================== MULTIPLE CHOICE ==================== */}

        {draft.type ===
          "MULTIPLE_CHOICE" && (
          <div>
            <h3 className="mb-1 text-lg font-semibold">
              Answers
            </h3>

            <p className="mb-3 text-sm text-neutral-600">
              Select the radio button beside
              the correct answer.
            </p>

            <div className="space-y-3">
              {draft.choices.map(
                (choice, i) => {
                  const correct =
                    choice._id ===
                    draft.correctChoiceId;

                  return (
                    <div
                      key={choice._id}
                      className={`rounded border p-3 ${
                        correct
                          ? "border-green-400 bg-green-50"
                          : "border-neutral-300"
                      }`}
                    >
                      <div className="mb-2 flex items-center gap-2">

                        <input
                          type="radio"
                          id={`${choice._id}-correct`}
                          name={`${draft._id}-correct-answer`}
                          checked={correct}
                          onChange={() =>
                            updateField(
                              "correctChoiceId",
                              choice._id
                            )
                          }
                          className="h-4 w-4 accent-green-600"
                        />

                        <label
                          htmlFor={`${choice._id}-correct`}
                          className={`text-sm font-semibold ${
                            correct
                              ? "text-green-700"
                              : ""
                          }`}
                        >
                          {correct
                            ? "Correct Answer"
                            : "Possible Answer"}{" "}
                          {i + 1}
                        </label>

                        <button
                          type="button"
                          disabled={
                            draft.choices.length <= 2
                          }
                          title="Remove answer"
                          aria-label={`Remove answer ${i + 1}`}
                          onClick={() =>
                            removeChoice(choice._id)
                          }
                          className="ml-auto rounded p-2 text-red-600 hover:bg-red-100 disabled:opacity-30"
                        >
                          <FaTrash />
                        </button>
                      </div>

                      <textarea
                        aria-label={`Answer choice ${i + 1}`}
                        rows={2}
                        value={choice.text}
                        placeholder="Enter answer choice"
                        onChange={(e) =>
                          updateChoice(
                            choice._id,
                            e.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  );
                }
              )}
            </div>

            <button
              type="button"
              onClick={addChoice}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
            >
              <FaPlus />
              Add Another Answer
            </button>
          </div>
        )}

        {/* ==================== TRUE / FALSE ==================== */}

        {draft.type ===
          "TRUE_FALSE" && (
          <div>
            <h3 className="mb-1 text-lg font-semibold">
              Correct Answer
            </h3>

            <p className="mb-3 text-sm text-neutral-600">
              Choose whether the statement is
              true or false.
            </p>

            <div className="space-y-2">
              {[true, false].map(
                (value) => (
                  <label
                    key={String(value)}
                    className={`flex cursor-pointer items-center gap-3 rounded border p-3 ${
                      draft.correctBoolean ===
                      value
                        ? "border-green-400 bg-green-50"
                        : "border-neutral-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`${draft._id}-true-false`}
                      checked={
                        draft.correctBoolean ===
                        value
                      }
                      onChange={() =>
                        updateField(
                          "correctBoolean",
                          value
                        )
                      }
                      className="h-4 w-4 accent-green-600"
                    />

                    {value
                      ? "True"
                      : "False"}

                    {draft.correctBoolean ===
                      value && (
                      <FaCheckCircle className="ml-auto text-green-600" />
                    )}
                  </label>
                )
              )}
            </div>
          </div>
        )}

        {/* ==================== FILL IN THE BLANK ==================== */}

        {draft.type ===
          "FILL_IN_BLANK" && (
          <div>
            <h3 className="mb-1 text-lg font-semibold">
              Accepted Answers
            </h3>

            <p className="mb-3 text-sm text-neutral-600">
              Enter every acceptable answer.
              Answers are case-insensitive.
            </p>

            <div className="space-y-3">
              {(
                draft.acceptedAnswers || []
              ).map((answer, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2"
                >
                  <FaCheckCircle className="shrink-0 text-green-600" />

                  <input
                    type="text"
                    aria-label={`Accepted answer ${i + 1}`}
                    value={answer}
                    placeholder="Enter accepted answer"
                    onChange={(e) =>
                      updateAcceptedAnswer(
                        i,
                        e.target.value
                      )
                    }
                    className={inputClass}
                  />

                  <button
                    type="button"
                    aria-label={`Remove accepted answer ${i + 1}`}
                    title="Remove answer"
                    onClick={() =>
                      removeAcceptedAnswer(i)
                    }
                    className="rounded p-2 text-red-600 hover:bg-red-100"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addAcceptedAnswer}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
            >
              <FaPlus />
              Add Another Answer
            </button>
          </div>
        )}

        {/* Validation Error */}

        {error && (
          <div
            role="alert"
            className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {/* Question Actions */}

        <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">

          <button
            type="button"
            onClick={cancelEditing}
            className="rounded border border-neutral-300 bg-white px-4 py-2 hover:bg-neutral-100"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={saveQuestion}
            className="rounded bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
          >
            {initiallyEditing
              ? "Save Question"
              : "Update Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
