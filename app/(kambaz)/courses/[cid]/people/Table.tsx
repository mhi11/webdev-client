"use client";

import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import type { User } from "../../../account/users/page";
import PeopleDetails from "./Details";

export default function PeopleTable({
  users = [],
  fetchUsers = () => {},
}: {
  users?: User[];
  fetchUsers?: () => void;
}) {
  const [showDetails, setShowDetails] =
    useState(false);

  const [showUserId, setShowUserId] =
    useState<string | null>(null);

  const columns = [
    "Name",
    "Login ID",
    "Section",
    "Role",
    "Last Activity",
    "Total Activity",
  ];

  return (
    <div
      id="wd-people-table"
      className="overflow-x-auto"
    >
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            {columns.map((column) => (
              <th key={column} className="p-2">
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr
              key={user._id}
              className="odd:bg-neutral-50"
            >
              <td className="wd-full-name p-2 text-nowrap">
                <button
                  type="button"
                  className="cursor-pointer text-left text-red-700 hover:underline"
                  onClick={() => {
                    setShowDetails(true);
                    setShowUserId(user._id);
                  }}
                >
                  <FaUserCircle className="me-2 inline align-middle text-3xl text-neutral-500" />

                  <span className="wd-first-name">
                    {user.firstName}
                  </span>{" "}

                  <span className="wd-last-name">
                    {user.lastName}
                  </span>
                </button>
              </td>

              <td className="wd-login-id p-2">
                {user.loginId}
              </td>

              <td className="wd-section p-2">
                {user.section}
              </td>

              <td className="wd-role p-2">
                {user.role}
              </td>

              <td className="wd-last-activity p-2">
                {user.lastActivity}
              </td>

              <td className="wd-total-activity p-2">
                {user.totalActivity}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showDetails && (
        <PeopleDetails
          key={showUserId}
          uid={showUserId}
          onClose={() => {
            setShowDetails(false);
            setShowUserId(null);
            fetchUsers();
          }}
        />
      )}
    </div>
  );
}