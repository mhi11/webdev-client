"use client";

import { useState } from "react";
import * as client from "./client";

export default function Connection() {
  const [status, setStatus] = useState(
    "Click to read the connection status."
  );

  const readStatus = async () => {
    try {
      const response =
        await client.readConnectionStatus();

      setStatus(
        JSON.stringify(response, null, 2)
      );
    } catch {
      setStatus(
        "Unable to connect to the Express server."
      );
    }
  };

  return (
    <section id="wd-mongodb-connection">
      <h3 className="mb-3 text-xl font-semibold">
        MongoDB connection
      </h3>

      <p className="mb-3">
        Read the database connection status
        from the Express server.
      </p>

      <button
        type="button"
        className="rounded bg-blue-600 px-3 py-2 text-white"
        onClick={() => void readStatus()}
      >
        Read connection status
      </button>

      <pre className="mt-3 overflow-x-auto rounded bg-neutral-100 p-3">
        {status}
      </pre>

      <hr className="my-5" />
    </section>
  );
}