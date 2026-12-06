"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import * as client from "../../(kambaz)/account/client";

import type {
  User,
} from "../../(kambaz)/account/users/page";

export default function Lab6Users() {
  const [users, setUsers] =
    useState<User[]>([]);

  const [name, setName] =
    useState("");

  const [role, setRole] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    client.findAllUsers()
      .then((data) => {
        if (!cancelled) {
          setUsers(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Sign in as an administrator to manage users."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filterByName = async (
    next: string
  ) => {
    setName(next);
    setRole("");

    try {
      const data = next
        ? await client.findUsersByPartialName(next)
        : await client.findAllUsers();

      setUsers(data);
      setError("");
    } catch {
      setError("Unable to retrieve users");
    }
  };

  const filterByRole = async (
    next: string
  ) => {
    setRole(next);
    setName("");

    try {
      const data = next
        ? await client.findUsersByRole(next)
        : await client.findAllUsers();

      setUsers(data);
      setError("");
    } catch {
      setError("Unable to retrieve users");
    }
  };

  const createUser = async () => {
    try {
      const user = await client.createUser({
        firstName: "New",
        lastName: "User",
        username: `newuser${Date.now()}`,
        password: "password123",
        section: "S101",
        role: "STUDENT",
      });

      setName("");
      setRole("");

      const allUsers =
        await client.findAllUsers();

      setUsers(allUsers);
      setError("");

      console.log("Created user", user._id);
    } catch {
      setError(
        "Administrator access is required to create users."
      );
    }
  };

  return (
    <section id="wd-lab6-users">
      <h3 className="mb-3 text-xl font-semibold">
        Users
      </h3>

      <div className="mb-3 flex flex-wrap gap-2">

        <button
          type="button"
          className="rounded bg-red-600 px-3 py-2 text-white"
          onClick={() => void createUser()}
        >
          + Users
        </button>

        <input
          value={name}
          placeholder="Search people"
          className="rounded border px-3 py-2"
          onChange={(e) =>
            void filterByName(e.target.value)
          }
        />

        <select
          value={role}
          className="rounded border px-3 py-2"
          onChange={(e) =>
            void filterByRole(e.target.value)
          }
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
          <option value="USER">Users</option>
        </select>

      </div>

      {error && (
        <p className="mb-3 text-red-600">
          {error}{" "}

          <Link
            href="/account/signin"
            className="text-blue-600 underline"
          >
            Sign in
          </Link>
        </p>
      )}

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr
              key={user._id}
              className="odd:bg-neutral-100"
            >
              <td className="p-2">
                {user.firstName} {user.lastName}
              </td>

              <td className="p-2">
                {user.role}
              </td>

              <td className="p-2">
                {user.email}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Link
        href="/account/users"
        className="mt-3 inline-block text-blue-600 underline"
      >
        Open full Users management screen
      </Link>

      <hr className="my-5" />
    </section>
  );
}