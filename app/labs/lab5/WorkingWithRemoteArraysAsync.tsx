"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import {
  FaPlusCircle,
  FaTrash,
  FaPencilAlt,
} from "react-icons/fa";

import { TiDelete } from "react-icons/ti";
import * as client from "./client";

export default function WorkingWithRemoteArraysAsync() {
  const [todos, setTodos] = useState<client.Todo[]>([]);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [editingTitle, setEditingTitle] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const handleError = (error: unknown) => {
    if (axios.isAxiosError(error)) {
      setErrorMessage(
        error.response?.data?.message ||
        error.message
      );
    } else {
      setErrorMessage("An unexpected error occurred.");
    }
  };

  useEffect(() => {
    client.fetchTodos()
      .then(setTodos)
      .catch((error) => {
        setErrorMessage(
          error.response?.data?.message ||
          error.message
        );
      });
  }, []);

  // GET: Create
  const createNewTodo = async () => {
    try {
      setErrorMessage("");
      setTodos(await client.createNewTodo());
    } catch (error) {
      handleError(error);
    }
  };

  // GET: Remove
  const removeTodo = async (todo: client.Todo) => {
    try {
      setErrorMessage("");
      setTodos(await client.removeTodo(todo));
    } catch (error) {
      handleError(error);
    }
  };

  // POST: Create
  const postNewTodo = async () => {
    try {
      setErrorMessage("");

      const newTodo = await client.postNewTodo({
        title: "New Posted Todo",
        completed: false,
      });

      setTodos((previous) => [
        ...previous,
        newTodo,
      ]);
    } catch (error) {
      handleError(error);
    }
  };

  // DELETE
  const deleteTodo = async (todo: client.Todo) => {
    try {
      setErrorMessage("");

      await client.deleteTodo(todo);

      setTodos((previous) =>
        previous.filter((t) => t.id !== todo.id)
      );
    } catch (error) {
      handleError(error);
    }
  };

  // PUT: Update
  const updateTodo = async (todo: client.Todo) => {
    try {
      setErrorMessage("");

      await client.updateTodo(todo);

      setTodos((previous) =>
        previous.map((t) =>
          t.id === todo.id ? todo : t
        )
      );

      setEditingId(null);
    } catch (error) {
      handleError(error);
    }
  };

  // Begin editing
  const editTodo = (todo: client.Todo) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  return (
    <div id="wd-working-with-remote-arrays-async">
      <h3 className="text-xl font-semibold">
        Working with Arrays Asynchronously
      </h3>

      <div className="flex justify-between items-center my-3">
        <h4 className="font-semibold">Todos</h4>

        <div className="flex items-center gap-3">

          {/* GET create */}
          <button
            id="wd-create-todo"
            onClick={createNewTodo}
            aria-label="Create todo using GET"
          >
            <FaPlusCircle
              className="cursor-pointer text-green-600 text-xl"
            />
          </button>

          {/* POST create */}
          <button
            id="wd-post-todo"
            onClick={postNewTodo}
            aria-label="Create todo using POST"
          >
            <FaPlusCircle
              className="cursor-pointer text-blue-600 text-xl"
            />
          </button>

        </div>
      </div>

      {/* Error message */}
      {errorMessage && (
        <p
          id="wd-todo-error-message"
          className="rounded bg-red-100 px-3 py-2 text-red-800 mb-3"
        >
          {errorMessage}
        </p>
      )}

      {/* Todo list */}
      <ul className="border rounded divide-y">

        {todos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-3 p-3"
          >

            {/* Update completion */}
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={(e) =>
                updateTodo({
                  ...todo,
                  completed: e.target.checked,
                })
              }
            />

            {/* Edit title or display title */}
            {editingId === todo.id ? (
              <input
                autoFocus
                className="border rounded p-1 flex-1 min-w-0"
                value={editingTitle}
                onChange={(e) =>
                  setEditingTitle(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    updateTodo({
                      ...todo,
                      title: editingTitle,
                    });
                  }

                  if (e.key === "Escape") {
                    setEditingId(null);
                  }
                }}
              />
            ) : (
              <span
                className={`flex-1 ${
                  todo.completed ? "line-through" : ""
                }`}
              >
                {todo.title}
              </span>
            )}

            {/* Edit button */}
            <button
              id="wd-edit-todo"
              aria-label={`Edit ${todo.title}`}
              onClick={() => editTodo(todo)}
            >
              <FaPencilAlt
                className="cursor-pointer text-blue-600"
              />
            </button>

            {/* GET remove */}
            <button
              id="wd-remove-todo"
              aria-label={`Remove ${todo.title}`}
              onClick={() => removeTodo(todo)}
            >
              <FaTrash
                className="cursor-pointer text-red-600"
              />
            </button>

            {/* HTTP DELETE */}
            <button
              id="wd-delete-todo"
              aria-label={`Delete ${todo.title}`}
              onClick={() => deleteTodo(todo)}
            >
              <TiDelete
                className="cursor-pointer text-2xl text-red-600"
              />
            </button>

          </li>
        ))}

      </ul>

      <hr className="my-4" />
    </div>
  );
}