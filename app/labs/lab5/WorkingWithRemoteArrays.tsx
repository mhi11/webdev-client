"use client";

import { useState } from "react";

export default function WorkingWithRemoteArrays() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const API = `${HTTP_SERVER}/lab5/todos`;

  const [todo, setTodo] = useState({
    id: "1",
    title: "Task 1",
    completed: false,
    description: "",
  });

  const buttonStyle =
    "rounded bg-blue-600 px-3 py-1.5 text-sm text-white";

  const inputStyle = "border rounded p-2";

  return (
    <div id="wd-working-with-remote-arrays">
      <h3 className="text-xl font-semibold">
        Working with Arrays
      </h3>

      {/* Retrieve all todos */}
      <h4 className="font-semibold mt-3">
        Retrieving Arrays
      </h4>

      <a
        id="wd-retrieve-todos"
        href={API}
        className={buttonStyle}
      >
        Get Todos
      </a>

      {/* Retrieve by ID */}
      <h4 className="font-semibold mt-3">
        Retrieving an Item from an Array by ID
      </h4>

      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-retrieve-todo-by-id"
          href={`${API}/${todo.id}`}
          className={buttonStyle}
        >
          Get Todo by ID
        </a>

        <input
          id="wd-todo-id"
          className={inputStyle}
          value={todo.id}
          onChange={(e) =>
            setTodo({ ...todo, id: e.target.value })
          }
        />
      </div>

      {/* Filter completed todos */}
      <h4 className="font-semibold mt-3">
        Filtering Array Items
      </h4>

      <a
        id="wd-retrieve-completed-todos"
        href={`${API}?completed=true`}
        className={buttonStyle}
      >
        Get Completed Todos
      </a>

      {/* Create todo */}
      <h4 className="font-semibold mt-3">
        Creating new Items in an Array
      </h4>

      <a
        id="wd-create-todo"
        href={`${API}/create`}
        className={buttonStyle}
      >
        Create Todo
      </a>

      {/* Delete todo */}
      <h4 className="font-semibold mt-3">
        Removing from an Array
      </h4>

      <a
        id="wd-remove-todo"
        href={`${API}/${todo.id}/delete`}
        className={buttonStyle}
      >
        Remove Todo with ID = {todo.id}
      </a>

      {/* Update todo */}
      <h4 className="font-semibold mt-3">
        Updating an Item in an Array
      </h4>

      <div className="flex flex-wrap items-center gap-2 my-2">
        <a
          id="wd-update-todo-title"
          href={`${API}/${todo.id}/title/${encodeURIComponent(todo.title)}`}
          className={buttonStyle}
        >
          Update Todo
        </a>

        <input
          className={inputStyle}
          value={todo.id}
          onChange={(e) =>
            setTodo({ ...todo, id: e.target.value })
          }
        />

        <input
          id="wd-todo-title"
          className={inputStyle}
          value={todo.title}
          onChange={(e) =>
            setTodo({ ...todo, title: e.target.value })
          }
        />
      </div>

      {/* Update completed */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-todo-completed"
          href={`${API}/${todo.id}/completed/${todo.completed}`}
          className={buttonStyle}
        >
          Complete Todo ID = {todo.id}
        </a>

        <input
          id="wd-todo-completed"
          type="checkbox"
          checked={todo.completed}
          onChange={(e) =>
            setTodo({ ...todo, completed: e.target.checked })
          }
        />
      </div>

      {/* Update description */}
      <div className="flex items-center gap-2 my-2">
        <a
          id="wd-update-todo-description"
          href={`${API}/${todo.id}/description/${encodeURIComponent(todo.description)}`}
          className={buttonStyle}
        >
          Describe Todo ID = {todo.id}
        </a>

        <input
          id="wd-todo-description"
          className={inputStyle}
          value={todo.description}
          onChange={(e) =>
            setTodo({ ...todo, description: e.target.value })
          }
        />
      </div>

      <hr className="my-4" />
    </div>
  );
}