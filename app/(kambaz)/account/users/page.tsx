"use client";

import { useEffect, useState, useRef } from "react";
import PeopleTable from "../../courses/[cid]/people/Table";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export type User = {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  role: string;
  email?: string;
  loginId?: string;
  section?: string;
  lastActivity?: string;
  totalActivity?: string;
};

export default function Users() {
  const { currentUser } = useAccountContext();

  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  const requestId = useRef(0);

  const fetchUsers = async () => {
    const id = ++requestId.current;

    const users = role
      ? await client.findUsersByRole(role)
      : name
        ? await client.findUsersByPartialName(name)
        : await client.findAllUsers();

    if (id === requestId.current) {
      setUsers(users);
    }
  };

  const filterUsersByRole = async (role: string) => {
    setRole(role);
    setName("");

    const id = ++requestId.current;

    const users = role
      ? await client.findUsersByRole(role)
      : await client.findAllUsers();

    if (id === requestId.current) {
      setUsers(users);
    }
  };

  const filterUsersByName = async (name: string) => {
    setName(name);
    setRole("");

    const id = ++requestId.current;

    const users = name
      ? await client.findUsersByPartialName(name)
      : await client.findAllUsers();

    if (id === requestId.current) {
      setUsers(users);
    }
  };

  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      section: "S101",
      role: "STUDENT",
    });

    const id = ++requestId.current;

    if (role || name) {
      setRole("");
      setName("");

      const allUsers = await client.findAllUsers();

      if (id === requestId.current) {
        setUsers(allUsers);
      }
    } else {
      setUsers((previousUsers) => [
        ...previousUsers,
        user,
      ]);
    }
  };

  useEffect(() => {
    if (currentUser?.role !== "ADMIN") {
      return;
    }

    let cancelled = false;
    const id = ++requestId.current;

    client.findAllUsers().then((data) => {
      if (!cancelled && id === requestId.current) {
        setUsers(data);
      }
    });

    return () => {
      cancelled = true;
      requestId.current++;
    };
  }, [currentUser?.role]);

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="p-4">
        You must be an administrator to access this page.
      </div>
    );
  }

  return (
    <div id="wd-account-users">
      <h3 className="mb-4 text-xl font-semibold">
        Users
      </h3>

      <button
        type="button"
        onClick={() => void createUser()}
        className="wd-create-user float-end rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
      >
        + Users
      </button>

      <input
        value={name}
        onChange={(e) =>
          void filterUsersByName(e.target.value)
        }
        placeholder="Search people"
        className="wd-filter-by-name me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1"
      />

      <select
        value={role}
        onChange={(e) =>
          void filterUsersByRole(e.target.value)
        }
        className="wd-select-role mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1"
      >
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>

      <PeopleTable
        users={users}
        fetchUsers={() => void fetchUsers()}
      />
    </div>
  );
}