
import type {
  Question,
  QuestionType,
  Quiz,
  QuizAvailability,
} from "./types";

export const isFacultyRole = (
  role?: string
): boolean =>
  role === "FACULTY" || role === "ADMIN";

export const getQuizPoints = (
  quiz: Quiz
): number =>
  quiz.questions.reduce(
    (total, question) =>
      total + question.points,
    0
  );

export const getQuizAvailability = (
  quiz: Quiz
): QuizAvailability => {
  const now = Date.now();

  if (
    quiz.availableDate &&
    now < new Date(quiz.availableDate).getTime()
  ) {
    return "NOT_AVAILABLE";
  }

  if (
    quiz.untilDate &&
    now >= new Date(quiz.untilDate).getTime()
  ) {
    return "CLOSED";
  }

  return "AVAILABLE";
};

export const formatDate = (
  value?: string | null
): string => {
  if (!value) {
    return "None";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "None";
  }

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const availabilityLabel = (
  quiz: Quiz
): string => {
  switch (getQuizAvailability(quiz)) {
    case "CLOSED":
      return "Closed";

    case "NOT_AVAILABLE":
      return `Not available until ${formatDate(
        quiz.availableDate
      )}`;

    default:
      return "Available";
  }
};

export const toDateTimeLocal = (
  value?: string
): string => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const localDate = new Date(
    date.getTime() -
      date.getTimezoneOffset() * 60 * 1000
  );

  return localDate
    .toISOString()
    .slice(0, 16);
};

export const fromDateTimeLocal = (
  value: string
): string => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toISOString();
};

export const createId = (): string =>
  globalThis.crypto.randomUUID();

export const createQuestion = (
  type: QuestionType = "MULTIPLE_CHOICE"
): Question => {
  const choices = [
    {
      _id: createId(),
      text: "",
    },
    {
      _id: createId(),
      text: "",
    },
  ];

  return {
    _id: createId(),
    title: "Question",
    type,
    points: 1,
    question: "",
    choices,
    correctChoiceId: choices[0]._id,
    correctBoolean: true,
    acceptedAnswers: [""],
  };
};

export const questionTypeLabel = (
  type: QuestionType
): string => {
  switch (type) {
    case "MULTIPLE_CHOICE":
      return "Multiple Choice";

    case "TRUE_FALSE":
      return "True/False";

    case "FILL_IN_BLANK":
      return "Fill in the Blank";
  }
};

export const shuffleArray = <T,>(
  items: T[]
): T[] => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(
      Math.random() * (i + 1)
    );

    [result[i], result[j]] = [
      result[j],
      result[i],
    ];
  }

  return result;
};

export const formatTimeRemaining = (
  seconds: number
): string => {
  const remaining = Math.max(
    0,
    Math.floor(seconds)
  );

  const hours = Math.floor(
    remaining / 3600
  );

  const minutes = Math.floor(
    (remaining % 3600) / 60
  );

  const secs = remaining % 60;

  const pad = (number: number) =>
    String(number).padStart(2, "0");

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(secs)}`
    : `${pad(minutes)}:${pad(secs)}`;
};

export const htmlHasContent = (
  html: string
): boolean =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim().length > 0;
