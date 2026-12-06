"use client";

import { useEffect, useState } from "react";
import * as client from "./client";
import type { Todo } from "./client";

export default function Lab6Todos() {
  const [todos, setTodos] =
    useState<Todo[]>([]);

  const [title, setTitle] =
    useState("");

  const [completedOnly, setCompletedOnly] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    client.findAllTodos()
      .then((data) => {
        if (!cancelled) {
          setTodos(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to retrieve todos");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const reload = async () => {
    const data = completedOnly
      ? await client.findCompletedTodos()
      : await client.findAllTodos();

    setTodos(data);
  };

  const findAll = async () => {
    setCompletedOnly(false);

    const data =
      await client.findAllTodos();

    setTodos(data);
  };

  const findCompleted = async () => {
    setCompletedOnly(true);

    const data =
      await client.findCompletedTodos();

    setTodos(data);
  };

  const createTodo = async () => {
    if (!title.trim()) return;

    await client.createTodo({
      title: title.trim(),
      completed: false,
    });

    setTitle("");

    await reload();
  };

  const toggleTodo = async (todo: Todo) => {
    await client.updateTodo({
      ...todo,
      completed: !todo.completed,
    });

    await reload();
  };

  const deleteTodo = async (id: string) => {
    await client.deleteTodo(id);

    await reload();
  };

  return (
    <section id="wd-lab6-todos">
      <h3 className="mb-3 text-xl font-semibold">
        Lab 6 todos (Mongoose CRUD)
      </h3>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={() => void findAll()}
        >
          Find all
        </button>

        <button
          type="button"
          className="rounded bg-green-600 px-3 py-2 text-white"
          onClick={() => void findCompleted()}
        >
          Find completed
        </button>

        <button
          type="button"
          disabled={!title.trim()}
          className="rounded bg-red-600 px-3 py-2 text-white disabled:opacity-50"
          onClick={() => void createTodo()}
        >
          Create
        </button>

        <input
          value={title}
          placeholder="Todo title"
          className="rounded border border-neutral-300 px-3 py-2"
          onChange={(e) =>
            setTitle(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              void createTodo();
            }
          }}
        />
      </div>

      {error && (
        <p className="text-red-600">
          {error}
        </p>
      )}

      <ul className="divide-y rounded border border-neutral-300">
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="flex items-center gap-3 p-3"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() =>
                void toggleTodo(todo)
              }
            />

            <span
              className={`flex-1 ${
                todo.completed
                  ? "line-through text-neutral-500"
                  : ""
              }`}
            >
              {todo.title}
            </span>

            <button
              type="button"
              className="rounded bg-red-600 px-3 py-1 text-white"
              onClick={() =>
                void deleteTodo(todo._id)
              }
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="mt-2 text-neutral-500">
          No todos found.
        </p>
      )}

      <hr className="my-5" />
    </section>
  );
}