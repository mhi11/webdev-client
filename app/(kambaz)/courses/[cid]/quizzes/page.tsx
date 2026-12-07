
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
  FaPlus,
  FaSearch,
  FaEllipsisV,
  FaGripVertical,
  FaCaretDown,
  FaCaretRight,
} from "react-icons/fa";

import { IoClipboardOutline } from "react-icons/io5";

import {
  useAccountContext,
} from "../../../account/AccountContext";

import * as client from "./client";

import type { Quiz } from "./types";

import {
  availabilityLabel,
  formatDate,
  getQuizPoints,
  isFacultyRole,
} from "./utils";

import QuizStatus from "./QuizStatus";

type SortOption =
  | "NAME"
  | "DUE_DATE"
  | "AVAILABLE_DATE";

export default function Quizzes() {
  const { cid } =
    useParams<{ cid: string }>();

  const router = useRouter();

  const { currentUser } =
    useAccountContext();

  const canEdit = isFacultyRole(
    currentUser?.role
  );

  const [quizzes, setQuizzes] =
    useState<Quiz[]>([]);

  const [search, setSearch] =
    useState("");

  const [sort, setSort] =
    useState<SortOption>("NAME");

  const [openMenu, setOpenMenu] =
    useState<string | null>(null);

  const [expanded, setExpanded] =
    useState(true);

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  // ==================== LOAD QUIZZES ====================

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(async () => {
      if (cancelled) return;

      setLoading(true);
      setError("");

      try {
        const data =
          await client.findQuizzesForCourse(cid);

        if (!cancelled) {
          setQuizzes(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            client.getErrorMessage(
              err,
              "Unable to load quizzes."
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
  }, [cid, currentUser?._id]);

  // ==================== CREATE QUIZ ====================

  const onCreateQuiz = async () => {
    if (!canEdit || busy) return;

    try {
      setBusy(true);
      setError("");

      const quiz =
        await client.createQuiz(cid);

      router.push(
        `/courses/${cid}/quizzes/${quiz._id}/edit`
      );
    } catch (err) {
      setError(
        client.getErrorMessage(
          err,
          "Unable to create quiz."
        )
      );
    } finally {
      setBusy(false);
    }
  };

  // ==================== DELETE QUIZ ====================

  const onDeleteQuiz = async (
    quizId: string
  ) => {
    if (!canEdit || busy) return;

    if (
      !window.confirm(
        "Delete this quiz and its saved attempts?"
      )
    ) {
      return;
    }

    try {
      setBusy(true);
      setError("");

      await client.deleteQuiz(quizId);

      setQuizzes((previous) =>
        previous.filter(
          (quiz) => quiz._id !== quizId
        )
      );

      setOpenMenu(null);
    } catch (err) {
      setError(
        client.getErrorMessage(
          err,
          "Unable to delete quiz."
        )
      );
    } finally {
      setBusy(false);
    }
  };

  // ==================== PUBLISH QUIZ ====================

  const onTogglePublished = async (
    quiz: Quiz
  ) => {
    if (!canEdit || busy) return;

    try {
      setBusy(true);
      setError("");

      const updated =
        await client.setPublished(
          quiz._id,
          !quiz.published
        );

      setQuizzes((previous) =>
        previous.map((item) =>
          item._id === updated._id
            ? updated
            : item
        )
      );

      setOpenMenu(null);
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

  // ==================== FILTER AND SORT ====================

  const dateValue = (
    value: string
  ): number => {
    if (!value) return Infinity;

    const date = new Date(value).getTime();

    return Number.isFinite(date)
      ? date
      : Infinity;
  };

  const visibleQuizzes = quizzes
    .filter((quiz) =>
      quiz.title
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === "DUE_DATE") {
        return (
          dateValue(a.dueDate) -
          dateValue(b.dueDate) ||
          a.title.localeCompare(b.title)
        );
      }

      if (sort === "AVAILABLE_DATE") {
        return (
          dateValue(a.availableDate) -
          dateValue(b.availableDate) ||
          a.title.localeCompare(b.title)
        );
      }

      return a.title.localeCompare(b.title);
    });

  return (
    <div id="wd-quizzes">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        {/* Search */}

        <div className="flex w-full max-w-sm items-center gap-2 rounded border border-neutral-300 px-3 py-2">
          <FaSearch className="text-neutral-500" />

          <input
            id="wd-search-quiz"
            className="w-full outline-none"
            placeholder="Search for Quiz"
            aria-label="Search for Quiz"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>

        {/* Sort and Add */}

        <div className="flex flex-wrap gap-2">
          <select
            id="wd-sort-quizzes"
            value={sort}
            aria-label="Sort quizzes"
            onChange={(e) =>
              setSort(
                e.target.value as SortOption
              )
            }
            className="rounded border border-neutral-300 bg-white px-3 py-2"
          >
            <option value="NAME">
              Sort by Name
            </option>

            <option value="DUE_DATE">
              Sort by Due Date
            </option>

            <option value="AVAILABLE_DATE">
              Sort by Available Date
            </option>
          </select>

          {canEdit && (
            <button
              id="wd-add-quiz"
              type="button"
              disabled={busy}
              onClick={() =>
                void onCreateQuiz()
              }
              className="inline-flex items-center gap-2 rounded bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              <FaPlus />
              Quiz
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="p-4 text-neutral-500">
          Loading quizzes...
        </p>
      ) : (
        <div className="rounded border border-neutral-300">

          {/* Group Header */}

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() =>
              setExpanded(!expanded)
            }
            className="flex w-full items-center gap-3 bg-neutral-200 p-4 text-left font-semibold"
          >
            <FaGripVertical />

            {expanded ? (
              <FaCaretDown />
            ) : (
              <FaCaretRight />
            )}

            Assignment Quizzes
          </button>

          {expanded && (
            <div>
              {visibleQuizzes.length === 0 ? (
                <p className="p-5 text-neutral-600">
                  {search
                    ? "No quizzes match your search."
                    : canEdit
                      ? "No quizzes yet. Click + Quiz to create a quiz."
                      : "No quizzes are available."}
                </p>
              ) : (
                visibleQuizzes.map((quiz) => (
                  <div
                    key={quiz._id}
                    className="wd-quiz flex items-center gap-3 border-t border-l-4 border-neutral-300 border-l-green-600 bg-white p-4"
                  >
                    {canEdit && (
                      <FaGripVertical className="shrink-0 text-neutral-500" />
                    )}

                    <IoClipboardOutline className="shrink-0 text-2xl text-green-700" />

                    {/* Quiz Information */}

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/courses/${cid}/quizzes/${quiz._id}`}
                        className="wd-quiz-link font-semibold text-neutral-900 hover:text-red-700 hover:underline"
                      >
                        {quiz.title}
                      </Link>

                      <div className="mt-1 flex flex-wrap gap-x-2 text-sm text-neutral-600">
                        <span className="font-medium">
                          {availabilityLabel(quiz)}
                        </span>

                        <span>|</span>

                        <span>
                          Due{" "}
                          {formatDate(quiz.dueDate)}
                        </span>

                        <span>|</span>

                        <span>
                          {getQuizPoints(quiz)} pts
                        </span>

                        <span>|</span>

                        <span>
                          {quiz.questions.length}{" "}
                          {quiz.questions.length === 1
                            ? "question"
                            : "questions"}
                        </span>
                      </div>

                      {!canEdit && (
                        <p className="mt-1 text-sm font-medium">
                          Score:{" "}
                          {quiz.latestScore == null
                            ? "Not attempted"
                            : `${quiz.latestScore}/${quiz.latestTotalPoints ?? getQuizPoints(quiz)}`}
                        </p>
                      )}
                    </div>

                    {/* Faculty Controls */}

                    {canEdit && (
                      <>
                        <QuizStatus
                          published={quiz.published}
                          disabled={busy}
                          onToggle={() =>
                            void onTogglePublished(quiz)
                          }
                        />

                        <div className="relative">
                          <button
                            type="button"
                            aria-label={`Actions for ${quiz.title}`}
                            aria-expanded={
                              openMenu === quiz._id
                            }
                            className="rounded p-2 hover:bg-neutral-100"
                            onClick={() =>
                              setOpenMenu(
                                openMenu === quiz._id
                                  ? null
                                  : quiz._id
                              )
                            }
                          >
                            <FaEllipsisV />
                          </button>

                          {openMenu === quiz._id && (
                            <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded border border-neutral-300 bg-white py-1 shadow-lg">
                              <Link
                                href={`/courses/${cid}/quizzes/${quiz._id}`}
                                className="block px-4 py-2 text-sm hover:bg-neutral-100"
                              >
                                Edit
                              </Link>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void onDeleteQuiz(
                                    quiz._id
                                  )
                                }
                                className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-neutral-100"
                              >
                                Delete
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void onTogglePublished(quiz)
                                }
                                className="block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100"
                              >
                                {quiz.published
                                  ? "Unpublish"
                                  : "Publish"}
                              </button>

                              <div className="border-t border-neutral-200 px-3 py-2">
                                <label className="mb-1 block text-xs font-medium">
                                  Sort quizzes
                                </label>

                                <select
                                  value={sort}
                                  aria-label="Sort quizzes"
                                  onChange={(e) => {
                                    setSort(
                                      e.target.value as SortOption
                                    );

                                    setOpenMenu(null);
                                  }}
                                  className="w-full rounded border border-neutral-300 p-1 text-sm"
                                >
                                  <option value="NAME">
                                    Name
                                  </option>

                                  <option value="DUE_DATE">
                                    Due Date
                                  </option>

                                  <option value="AVAILABLE_DATE">
                                    Available Date
                                  </option>
                                </select>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
