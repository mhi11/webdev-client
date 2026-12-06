"use client";

import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import { BsPencil, BsCheckLg } from "react-icons/bs";

import * as client from "../../../account/client";

import { useAccountContext } from "../../../account/AccountContext";

import type { User } from "../../../account/users/page";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const {
    currentUser,
    setCurrentUser,
  } = useAccountContext();

  const [user, setUser] =
    useState<Partial<User>>({});

  const [name, setName] =
    useState("");

  const [editing, setEditing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const isAdmin =
    currentUser?.role === "ADMIN";

  const isFaculty =
    currentUser?.role === "FACULTY";

  const editingSelf =
    currentUser?._id === uid;

  const canEdit =
    isAdmin ||
    editingSelf ||
    (
      isFaculty &&
      user.role === "STUDENT"
    );

  const canDelete =
    isAdmin ||
    (
      isFaculty &&
      user.role === "STUDENT"
    );

  useEffect(() => {
    if (!uid) return;

    let cancelled = false;

    client
      .findUserById(uid)
      .then((data) => {
        if (!cancelled) {
          setUser(data ?? {});

          setName(
            `${data?.firstName ?? ""} ${data?.lastName ?? ""}`.trim()
          );
        }
      })
      .catch((error) => {
        console.error(
          "Unable to retrieve user",
          error
        );
      });

    return () => {
      cancelled = true;
    };
  }, [uid]);

  if (!uid) return null;

  const deleteUser = async () => {
    if (!canDelete || saving) return;

    try {
      setSaving(true);

      await client.deleteUser(uid);

      onClose();
    } catch (error) {
      console.error(
        "Unable to delete user",
        error
      );

      alert("Unable to delete user");
    } finally {
      setSaving(false);
    }
  };

  const saveUser = async () => {
    if (!canEdit || saving) return;

    const [
      firstName = "",
      ...lastNameParts
    ] = name.trim().split(/\s+/);

    const lastName =
      lastNameParts.join(" ");

    const updatedUser = {
      _id: uid,
      firstName,
      lastName,
      email: user.email,
      ...(isAdmin
        ? { role: user.role }
        : {}),
    };

    try {
      setSaving(true);

      const savedUser =
        await client.updateUser(
          updatedUser
        );

      setUser(savedUser);

      if (editingSelf && currentUser) {
        setCurrentUser({
          ...currentUser,
          ...savedUser,
        });
      }

      setEditing(false);

      onClose();
    } catch (error) {
      console.error(
        "Unable to update user",
        error
      );

      alert("Unable to update user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm overflow-y-auto bg-white p-4 shadow">

      <button
        onClick={onClose}
        type="button"
        aria-label="Close details"
        className="wd-close-details absolute end-2 top-2"
      >
        <IoCloseSharp className="text-3xl" />
      </button>

      <div className="mt-2 text-center">
        <FaUserCircle className="me-2 inline text-4xl text-neutral-500" />
      </div>

      <hr className="my-3" />

      {/* Name */}

      <div className="mb-3">

        {canEdit && !editing && (
          <button
            type="button"
            aria-label="Edit user"
            className="wd-edit float-end cursor-pointer text-xl"
            onClick={() =>
              setEditing(true)
            }
          >
            <BsPencil />
          </button>
        )}

        {canEdit && editing && (
          <button
            type="button"
            aria-label="Save user"
            disabled={saving}
            className="wd-save float-end cursor-pointer text-xl text-green-700"
            onClick={() =>
              void saveUser()
            }
          >
            <BsCheckLg />
          </button>
        )}

        {editing ? (
          <input
            className="wd-name mb-2 w-4/5 rounded border border-neutral-300 px-2 py-1"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void saveUser();
              }
            }}
          />
        ) : (
          <button
            type="button"
            disabled={!canEdit}
            className="wd-name text-lg text-red-700"
            onClick={() =>
              setEditing(true)
            }
          >
            {user.firstName}{" "}
            {user.lastName}
          </button>
        )}

      </div>

      {/* Email */}

      <div className="mb-2">
        <b>Email:</b>{" "}

        {editing ? (
          <input
            type="email"
            className="wd-email mt-1 w-full rounded border border-neutral-300 px-2 py-1"
            value={user.email ?? ""}
            onChange={(e) =>
              setUser({
                ...user,
                email: e.target.value,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void saveUser();
              }
            }}
          />
        ) : (
          <span className="wd-email">
            {user.email}
          </span>
        )}
      </div>

      {/* Role */}

      <div className="mb-2">
        <b>Roles:</b>{" "}

        {editing && isAdmin ? (
          <select
            className="wd-roles mt-1 w-full rounded border border-neutral-300 px-2 py-1"
            value={
              user.role ?? "STUDENT"
            }
            onChange={(e) =>
              setUser({
                ...user,
                role: e.target.value,
              })
            }
          >
            <option value="STUDENT">
              Student
            </option>

            <option value="TA">
              Assistant
            </option>

            <option value="FACULTY">
              Faculty
            </option>

            <option value="ADMIN">
              Administrator
            </option>

            <option value="USER">
              User
            </option>
          </select>
        ) : (
          <span className="wd-roles">
            {user.role}
          </span>
        )}
      </div>

      <div className="mb-2">
        <b>Login ID:</b>{" "}

        <span className="wd-login-id">
          {user.loginId}
        </span>
      </div>

      <div className="mb-2">
        <b>Section:</b>{" "}

        <span className="wd-section">
          {user.section}
        </span>
      </div>

      <div className="mb-2">
        <b>Total Activity:</b>{" "}

        <span className="wd-total-activity">
          {user.totalActivity}
        </span>
      </div>

      <hr className="my-3" />

      {canDelete && (
        <button
          onClick={() =>
            void deleteUser()
          }
          type="button"
          disabled={saving}
          className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
        >
          Delete
        </button>
      )}

      <button
        onClick={onClose}
        type="button"
        className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm"
      >
        Cancel
      </button>

    </div>
  );
}