"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaPlus } from "react-icons/fa";

import { useAccountContext } from "../../../../account/AccountContext";
import type { User } from "../../../../account/users/page";

import * as client from "../../../client";
import PeopleTable from "../Table";

const emptyPerson = {
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  role: "STUDENT",
};

export default function PeopleTablePage() {
  const { cid } =
    useParams<{ cid: string }>();

  const { currentUser } =
    useAccountContext();

  const [users, setUsers] =
    useState<User[]>([]);

  const [person, setPerson] =
    useState(emptyPerson);

  const [showEditor, setShowEditor] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const canEdit =
    currentUser?.role === "FACULTY" ||
    currentUser?.role === "ADMIN";

  const fetchUsers = async () => {
    try {
      const enrolled =
        await client.findUsersForCourse(
          cid
        );

      setUsers(enrolled);
      setError("");
    } catch (error) {
      console.error(
        "Unable to retrieve users",
        error
      );

      setError(
        "Unable to retrieve users"
      );
    }
  };

  useEffect(() => {
    let cancelled = false;

    client
      .findUsersForCourse(cid)
      .then((enrolled) => {
        if (!cancelled) {
          setUsers(enrolled);
          setError("");
        }
      })
      .catch((error) => {
        console.error(
          "Unable to retrieve users",
          error
        );

        if (!cancelled) {
          setUsers([]);

          setError(
            "Unable to retrieve users"
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cid]);

  const visibleUsers =
    users.filter((user) =>
      `${user.firstName} ${user.lastName} ${user.username}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  const onAddUser = () => {
    setPerson({ ...emptyPerson });
    setShowEditor(true);
  };

  const onSaveUser = async () => {
    if (!canEdit || saving) return;

    if (
      !person.username.trim() ||
      !person.password.trim() ||
      !person.firstName.trim() ||
      !person.lastName.trim()
    ) {
      alert(
        "Please complete the required fields"
      );

      return;
    }

    try {
      setSaving(true);

      await client.createUserForCourse(
        cid,
        person
      );

      await fetchUsers();

      setShowEditor(false);

      setPerson({ ...emptyPerson });
    } catch (error) {
      console.error(
        "Unable to create user",
        error
      );

      alert("Unable to create user");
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
          onChange={(e) =>
            setSearch(e.target.value)
          }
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

      {/* Faculty and administrator creation form */}

      {canEdit && showEditor && (
        <div className="mb-5 rounded-lg border border-neutral-300 bg-neutral-50 p-4">

          <h3 className="mb-4 text-lg font-semibold">
            Add User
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
                    firstName:
                      e.target.value,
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
                    lastName:
                      e.target.value,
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
                    username:
                      e.target.value,
                  })
                }
              />
            </label>

            <label className="block">
              Email

              <input
                type="email"
                className="mt-1 block w-full rounded border p-2"
                value={person.email}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    email:
                      e.target.value,
                  })
                }
              />
            </label>

            <label className="block">
              Password

              <input
                type="password"
                className="mt-1 block w-full rounded border p-2"
                value={person.password}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    password:
                      e.target.value,
                  })
                }
              />
            </label>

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
                setPerson({
                  ...emptyPerson,
                });
              }}
              className="rounded border bg-white px-4 py-2"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() =>
                void onSaveUser()
              }
              className="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : "Save"}
            </button>

          </div>

        </div>
      )}

      {/* Loading and error states */}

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

      {/* Reusable People Table */}

      {!loading && !error && (
        <PeopleTable
          users={visibleUsers}
          fetchUsers={() =>
            void fetchUsers()
          }
        />
      )}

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