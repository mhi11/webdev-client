"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signin = async () => {
    try {
      const user = await client.signin(credentials);

      if (!user) return;

      setCurrentUser(user);
      router.push("/dashboard");
    } catch {
      alert("Invalid username or password");
    }
  };

  return (
    <div id="wd-signin-screen" className="max-w-md">
      <h3 className="mb-3 text-2xl font-semibold">
        Sign in
      </h3>

      <input
        placeholder="username"
        id="wd-username"
        className="mb-2 w-full rounded border border-neutral-300 p-2"
        value={credentials.username}
        onChange={(e) =>
          setCredentials({
            ...credentials,
            username: e.target.value,
          })
        }
      />

      <input
        placeholder="password"
        type="password"
        id="wd-password"
        className="mb-3 w-full rounded border border-neutral-300 p-2"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({
            ...credentials,
            password: e.target.value,
          })
        }
      />

      <button
        type="button"
        onClick={signin}
        id="wd-signin-btn"
        className="mb-3 w-full rounded bg-red-600 px-4 py-2 font-medium text-white"
      >
        Sign in
      </button>

      <Link
        href="/account/signup"
        id="wd-signup-link"
        className="text-blue-600 underline"
      >
        Sign up
      </Link>

      {/* Final Project Information */}

      <div className="mt-6 border-t border-neutral-200 pt-4">
        <Link
          href="/final-project"
          id="wd-final-project-link"
          className="font-medium text-red-700 hover:underline"
        >
          Final Project Information
        </Link>

        <p className="mt-1 text-sm text-neutral-500">
          Team members, GitHub repositories, and deployment links.
        </p>
      </div>
    </div>
  );
}