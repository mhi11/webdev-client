import axios from "axios";

const HTTP_SERVER =
  process.env.NEXT_PUBLIC_HTTP_SERVER ||
  "http://localhost:4000";

const LAB6_API = `${HTTP_SERVER}/lab6`;

const api = axios.create({
  withCredentials: true,
});

export type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

export const readConnectionStatus = async () => {
  const response = await api.get(
    `${LAB6_API}/status`
  );

  return response.data;
};

export const findAllTodos = async (): Promise<Todo[]> => {
  const response = await api.get(
    `${LAB6_API}/todos`
  );

  return response.data;
};

export const findCompletedTodos = async (): Promise<Todo[]> => {
  const response = await api.get(
    `${LAB6_API}/todos`,
    {
      params: { completed: true },
    }
  );

  return response.data;
};

export const findTodoById = async (
  id: string
): Promise<Todo> => {
  const response = await api.get(
    `${LAB6_API}/todos/${id}`
  );

  return response.data;
};

export const createTodo = async (
  todo: Partial<Todo>
): Promise<Todo> => {
  const response = await api.post(
    `${LAB6_API}/todos`,
    todo
  );

  return response.data;
};

export const updateTodo = async (
  todo: Todo
): Promise<Todo> => {
  const response = await api.put(
    `${LAB6_API}/todos/${todo._id}`,
    todo
  );

  return response.data;
};

export const deleteTodo = async (
  id: string
) => {
  const response = await api.delete(
    `${LAB6_API}/todos/${id}`
  );

  return response.data;
};