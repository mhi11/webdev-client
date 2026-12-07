"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const router = useRouter();

  const { setCurrentUser } =
    useAccountContext();

  const [user, setUser] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    role: "STUDENT",
  });

  const signup = async () => {
    try {
      const current = await client.signup(user);

      setCurrentUser(current);
      router.push("/account/profile");
    } catch {
      alert(
        "Unable to sign up. Username may already be in use."
      );
    }
  };

  return (
    <div
      id="wd-signup-screen"
      className="max-w-md"
    >
      <h3 className="mb-3 text-2xl font-semibold">
        Sign up
      </h3>

      <input
        id="wd-username"
        placeholder="username"
        className="mb-2 w-full rounded border border-neutral-300 p-2"
        value={user.username}
        onChange={(e) =>
          setUser({
            ...user,
            username: e.target.value,
          })
        }
      />

      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className="mb-3 w-full rounded border border-neutral-300 p-2"
        value={user.password}
        onChange={(e) =>
          setUser({
            ...user,
            password: e.target.value,
          })
        }
      />

      <label
        htmlFor="wd-role"
        className="mb-1 block font-medium"
      >
        Account type
      </label>

      <select
        id="wd-role"
        className="mb-3 w-full rounded border border-neutral-300 p-2"
        value={user.role}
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

        <option value="FACULTY">
          Faculty
        </option>
      </select>

      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
        className="mb-3 w-full rounded bg-red-600 px-4 py-2 font-medium text-white"
      >
        Sign up
      </button>

      <Link
        href="/account/signin"
        id="wd-signin-link"
        className="block text-blue-600 underline"
      >
        Sign in
      </Link>
    </div>
  );
}