
export type QuestionType =
  | "MULTIPLE_CHOICE"
  | "TRUE_FALSE"
  | "FILL_IN_BLANK";

export type QuizType =
  | "Graded Quiz"
  | "Practice Quiz"
  | "Graded Survey"
  | "Ungraded Survey";

export type AssignmentGroup =
  | "Quizzes"
  | "Exams"
  | "Assignments"
  | "Project";

export type AnswerVisibility =
  | "IMMEDIATELY"
  | "AFTER_DUE_DATE"
  | "NEVER";

export type QuizAvailability =
  | "AVAILABLE"
  | "NOT_AVAILABLE"
  | "CLOSED";

export interface Choice {
  _id: string;
  text: string;
}

export interface Question {
  _id: string;
  title: string;
  type: QuestionType;
  points: number;
  question: string;
  choices: Choice[];
  correctChoiceId?: string;
  correctBoolean?: boolean;
  acceptedAnswers?: string[];
}

export interface Quiz {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  published: boolean;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: boolean;
  answerVisibility: AnswerVisibility;
  accessCode?: string;
  requiresAccessCode?: boolean;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  questions: Question[];
  latestScore?: number | null;
  latestTotalPoints?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentAnswer {
  questionId: string;
  answer: string;
}

export interface GradedAnswer {
  questionId: string;
  answer: string;
  correct: boolean;
  earnedPoints: number;
  possiblePoints: number;
}

export interface QuizResult {
  quizSnapshot: Quiz;
  answers: StudentAnswer[];
  results: GradedAnswer[];
  score: number;
  totalPoints: number;
  showCorrectAnswers: boolean;
}

export interface QuizAttempt {
  _id: string;
  quiz: string;
  course: string;
  user: string;
  attemptNumber: number;
  status: "IN_PROGRESS" | "SUBMITTED";
  startedAt: string;
  expiresAt: string | null;
  submittedAt: string | null;
  quizSnapshot: Quiz;
  answers: StudentAnswer[];
  results: GradedAnswer[];
  score: number | null;
  totalPoints: number;
  showCorrectAnswers: boolean;
}

export interface AttemptInformation {
  attemptsUsed: number;
  attemptLimit: number;
  attemptsRemaining: number;
  availability: QuizAvailability;
  canStart: boolean;
  activeAttempt: QuizAttempt | null;
  latestAttempt: QuizAttempt | null;
}

export const QUIZ_TYPES: QuizType[] = [
  "Graded Quiz",
  "Practice Quiz",
  "Graded Survey",
  "Ungraded Survey",
];

export const ASSIGNMENT_GROUPS: AssignmentGroup[] = [
  "Quizzes",
  "Exams",
  "Assignments",
  "Project",
];

export const QUESTION_TYPES: {
  value: QuestionType;
  label: string;
}[] = [
  {
    value: "MULTIPLE_CHOICE",
    label: "Multiple Choice",
  },
  {
    value: "TRUE_FALSE",
    label: "True/False",
  },
  {
    value: "FILL_IN_BLANK",
    label: "Fill in the Blank",
  },
];
