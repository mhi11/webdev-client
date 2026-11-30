import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const ASSIGNMENT_API = `${HTTP_SERVER}/lab5/assignment`;
const TODOS_API = `${HTTP_SERVER}/lab5/todos`;

export interface Assignment {
  id: number;
  title: string;
  description: string;
  due: string;
  completed: boolean;
  score: number;
}

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  description?: string;
}

// Welcome message
export const fetchWelcomeMessage = async () => {
  const response = await axios.get<string>(
    `${HTTP_SERVER}/lab5/welcome`
  );
  return response.data;
};

// Assignment
export const fetchAssignment = async () => {
  const response = await axios.get<Assignment>(
    ASSIGNMENT_API
  );
  return response.data;
};

export const updateTitle = async (title: string) => {
  const response = await axios.get<Assignment>(
    `${ASSIGNMENT_API}/title/${encodeURIComponent(title)}`
  );
  return response.data;
};

// GET todos
export const fetchTodos = async () => {
  const response = await axios.get<Todo[]>(TODOS_API);
  return response.data;
};

// GET create
export const createNewTodo = async () => {
  const response = await axios.get<Todo[]>(
    `${TODOS_API}/create`
  );
  return response.data;
};

// GET remove
export const removeTodo = async (todo: Todo) => {
  const response = await axios.get<Todo[]>(
    `${TODOS_API}/${todo.id}/delete`
  );
  return response.data;
};

// POST create
export const postNewTodo = async (
  todo: Omit<Todo, "id">
) => {
  const response = await axios.post<Todo>(
    TODOS_API,
    todo
  );
  return response.data;
};

// DELETE
export const deleteTodo = async (todo: Todo) => {
  const response = await axios.delete(
    `${TODOS_API}/${todo.id}`
  );
  return response.data;
};

// PUT update
export const updateTodo = async (todo: Todo) => {
  const response = await axios.put(
    `${TODOS_API}/${todo.id}`,
    todo
  );
  return response.data;
};

export const fetchHello = async () => {
  const response = await fetch("/api/lab5/hello");

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
};