"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaUserCircle } from "react-icons/fa";
import { FaPlus, FaPencilAlt, FaTrash } from "react-icons/fa";

import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../../../client";

type Person = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: string;
  section?: string;
  lastActivity?: string;
  totalActivity?: string;
  password?: string;
};

const emptyPerson: Person = {
  _id: "",
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  role: "STUDENT",
};

export default function PeopleTable() {
  const { cid } = useParams<{ cid: string }>();

  const { currentUser } = useAccountContext();

  const [users, setUsers] = useState<Person[]>([]);
  const [person, setPerson] = useState<Person>(emptyPerson);
  const [showEditor, setShowEditor] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canEdit = currentUser?.role === "FACULTY";

  // Retrieve users enrolled in this course
  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      setLoading(true);

      try {
        const data = await client.findUsersForCourse(cid);

        if (!cancelled) {
          setUsers(data);
          setError("");
        }
      } catch (error) {
        console.error("Unable to retrieve users", error);

        if (!cancelled) {
          setUsers([]);
          setError("Unable to retrieve users");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadUsers();

    return () => {
      cancelled = true;
    };
  }, [cid, currentUser]);

  // Filter users by name or username
  const visibleUsers = users.filter((user) =>
    `${user.firstName} ${user.lastName} ${user.username}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Open the creation form
  const onAddUser = () => {
    setPerson({ ...emptyPerson });
    setShowEditor(true);
  };

  // Open the editing form
  const onEditUser = (user: Person) => {
    setPerson({ ...user });
    setShowEditor(true);
  };

  // Create or update a user
  const onSaveUser = async () => {
    if (!canEdit || saving) return;

    if (
      !person.username.trim() ||
      !person.firstName.trim() ||
      !person.lastName.trim()
    ) {
      alert("Please complete the required fields");
      return;
    }

    if (!person._id && !person.password?.trim()) {
      alert("Please enter a password");
      return;
    }

    try {
      setSaving(true);

      if (person._id) {
        const updated = await client.updateUser(person);

        setUsers((users) =>
          users.map((user) =>
            user._id === updated._id ? updated : user
          )
        );
      } else {
        const created = await client.createUserForCourse(
          cid,
          person
        );

        setUsers((users) => [...users, created]);
      }

      setShowEditor(false);
      setPerson({ ...emptyPerson });
    } catch (error) {
      console.error("Unable to save user", error);
      alert("Unable to save user");
    } finally {
      setSaving(false);
    }
  };

  // Delete a user
  const onDeleteUser = async (userId: string) => {
    if (!canEdit || saving) return;

    const confirmed = window.confirm(
      "Delete this user account and all of its enrollments?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await client.deleteUser(userId);

      setUsers((users) =>
        users.filter((user) => user._id !== userId)
      );
    } catch (error) {
      console.error("Unable to delete user", error);
      alert("Unable to delete user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="wd-people">

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

        <input
          id="wd-search-people"
          placeholder="Search People"
          className="w-full max-w-sm rounded border border-neutral-300 px-3 py-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {canEdit && (
          <button
            id="wd-add-user"
            type="button"
            onClick={onAddUser}
            disabled={saving}
            className="flex items-center gap-2 rounded bg-red-600 px-4 py-2 font-medium text-white"
          >
            <FaPlus />
            People
          </button>
        )}
      </div>

      {/* User editor */}
      {canEdit && showEditor && (
        <div className="mb-5 rounded-lg border border-neutral-300 bg-neutral-50 p-4">

          <h3 className="mb-4 text-lg font-semibold">
            {person._id ? "Edit User" : "Add User"}
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <label className="block">
              First Name
              <input
                className="mt-1 block w-full rounded border p-2"
                value={person.firstName}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    firstName: e.target.value,
                  })
                }
              />
            </label>

            <label className="block">
              Last Name
              <input
                className="mt-1 block w-full rounded border p-2"
                value={person.lastName}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    lastName: e.target.value,
                  })
                }
              />
            </label>

            <label className="block">
              Username
              <input
                className="mt-1 block w-full rounded border p-2"
                value={person.username}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    username: e.target.value,
                  })
                }
              />
            </label>

            <label className="block">
              Email
              <input
                type="email"
                className="mt-1 block w-full rounded border p-2"
                value={person.email ?? ""}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    email: e.target.value,
                  })
                }
              />
            </label>

            {!person._id && (
              <label className="block">
                Password
                <input
                  type="password"
                  className="mt-1 block w-full rounded border p-2"
                  value={person.password ?? ""}
                  onChange={(e) =>
                    setPerson({
                      ...person,
                      password: e.target.value,
                    })
                  }
                />
              </label>
            )}

            <label className="block">
              Role
              <input
                className="mt-1 block w-full rounded border bg-neutral-100 p-2"
                value={person.role}
                readOnly
              />
            </label>

          </div>

          <div className="mt-4 flex justify-end gap-2">

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setShowEditor(false);
                setPerson({ ...emptyPerson });
              }}
              className="rounded border bg-white px-4 py-2"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void onSaveUser()}
              className="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>

          </div>
        </div>
      )}

      {loading && (
        <p className="p-3 text-neutral-500">
          Loading people...
        </p>
      )}

      {error && (
        <p className="p-3 text-red-600">
          {error}
        </p>
      )}

      {/* People table */}
      <div className="overflow-x-auto">
        <table
          id="wd-people-table"
          className="w-full border-collapse text-left"
        >
          <thead>
            <tr className="border-b-2 border-neutral-300">
              <th className="p-3">Name</th>
              <th className="p-3">Login ID</th>
              <th className="p-3">Section</th>
              <th className="p-3">Role</th>
              <th className="p-3">Last Activity</th>
              <th className="p-3">Total Activity</th>

              {canEdit && (
                <th className="p-3">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>
            {!loading &&
              visibleUsers.map((user) => (
                <tr
                  key={user._id}
                  className="wd-person border-b border-neutral-200 hover:bg-neutral-50"
                >

                  <td className="p-3">
                    <div className="flex items-center gap-3">

                      <FaUserCircle className="text-4xl text-neutral-400" />

                      <span className="font-medium text-red-700">
                        {user.firstName} {user.lastName}
                      </span>

                    </div>
                  </td>

                  <td className="p-3">
                    {user.username}
                  </td>

                  <td className="p-3">
                    {user.section || "—"}
                  </td>

                  <td className="p-3">
                    {user.role}
                  </td>

                  <td className="p-3">
                    {user.lastActivity || "—"}
                  </td>

                  <td className="p-3">
                    {user.totalActivity || "—"}
                  </td>

                  {canEdit && (
                    <td className="p-3">
                      {user.role === "STUDENT" && (
                        <div className="flex items-center gap-3">

                          <button
                            type="button"
                            aria-label={`Edit ${user.firstName}`}
                            disabled={saving}
                            onClick={() => onEditUser(user)}
                          >
                            <FaPencilAlt className="text-blue-600" />
                          </button>

                          <button
                            type="button"
                            aria-label={`Delete ${user.firstName}`}
                            disabled={saving}
                            onClick={() =>
                              void onDeleteUser(user._id)
                            }
                          >
                            <FaTrash className="text-red-600" />
                          </button>

                        </div>
                      )}
                    </td>
                  )}

                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {!loading &&
        !error &&
        visibleUsers.length === 0 && (
          <p className="p-4 text-neutral-500">
            No people found.
          </p>
        )}

    </div>
  );
}