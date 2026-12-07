
import axios from "axios";

import type {
  Quiz,
  QuizAttempt,
  QuizResult,
  StudentAnswer,
  AttemptInformation,
} from "./types";

const HTTP_SERVER = (
  process.env.NEXT_PUBLIC_HTTP_SERVER ||
  "http://localhost:4000"
).replace(/\/+$/, "");

const API = `${HTTP_SERVER}/api`;

const axiosWithCredentials = axios.create({
  withCredentials: true,
});

// ==================== QUIZ CRUD ====================

export const findQuizzesForCourse = async (
  courseId: string
): Promise<Quiz[]> => {
  const response =
    await axiosWithCredentials.get(
      `${API}/courses/${courseId}/quizzes`
    );

  return response.data;
};

export const findQuizById = async (
  quizId: string
): Promise<Quiz> => {
  const response =
    await axiosWithCredentials.get(
      `${API}/quizzes/${quizId}`
    );

  return response.data;
};

export const createQuiz = async (
  courseId: string
): Promise<Quiz> => {
  const response =
    await axiosWithCredentials.post(
      `${API}/courses/${courseId}/quizzes`
    );

  return response.data;
};

export const updateQuiz = async (
  quizId: string,
  updates: Partial<Quiz>
): Promise<Quiz> => {
  const response =
    await axiosWithCredentials.put(
      `${API}/quizzes/${quizId}`,
      updates
    );

  return response.data;
};

export const deleteQuiz = async (
  quizId: string
): Promise<void> => {
  await axiosWithCredentials.delete(
    `${API}/quizzes/${quizId}`
  );
};

export const setPublished = async (
  quizId: string,
  published: boolean
): Promise<Quiz> => {
  const response =
    await axiosWithCredentials.put(
      `${API}/quizzes/${quizId}/publish`,
      { published }
    );

  return response.data;
};

// ==================== FACULTY PREVIEW ====================

export const previewQuiz = async (
  quizId: string,
  answers: StudentAnswer[]
): Promise<QuizResult> => {
  const response =
    await axiosWithCredentials.post(
      `${API}/quizzes/${quizId}/preview`,
      { answers }
    );

  return response.data;
};

// ==================== STUDENT ATTEMPTS ====================

export const findMyAttempts = async (
  quizId: string
): Promise<AttemptInformation> => {
  const response =
    await axiosWithCredentials.get(
      `${API}/quizzes/${quizId}/attempts/me`
    );

  return response.data;
};

export const startAttempt = async (
  quizId: string,
  accessCode = ""
): Promise<QuizAttempt> => {
  const response =
    await axiosWithCredentials.post(
      `${API}/quizzes/${quizId}/attempts/start`,
      { accessCode }
    );

  return response.data;
};

export const findAttemptById = async (
  attemptId: string
): Promise<QuizAttempt> => {
  const response =
    await axiosWithCredentials.get(
      `${API}/quiz-attempts/${attemptId}`
    );

  return response.data;
};

export const saveAnswers = async (
  attemptId: string,
  answers: StudentAnswer[]
): Promise<QuizAttempt> => {
  const response =
    await axiosWithCredentials.put(
      `${API}/quiz-attempts/${attemptId}/answers`,
      { answers }
    );

  return response.data;
};

export const submitAttempt = async (
  attemptId: string,
  answers: StudentAnswer[]
): Promise<QuizAttempt> => {
  const response =
    await axiosWithCredentials.post(
      `${API}/quiz-attempts/${attemptId}/submit`,
      { answers }
    );

  return response.data;
};

// ==================== ERROR HANDLING ====================

export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong."
): string => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }

    switch (error.response?.status) {
      case 401:
        return "Please sign in.";

      case 403:
        return "You do not have permission to perform this action.";

      case 404:
        return "The requested quiz was not found.";

      case 409:
        return "The quiz or attempt has changed. Please try again.";
    }
  }

  return fallback;
};
