"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
  const [hello, setHello] = useState<{
    message?: string;
  }>({});

  const [error, setError] = useState("");

  useEffect(() => {
    client.fetchHello()
      .then(setHello)
      .catch((error) => setError(error.message));
  }, []);

  return (
    <div id="wd-hello-route">
      <h3 className="text-xl font-semibold">
        GET /api/lab5/hello (Next.js Route Handler)
      </h3>

      <pre className="bg-gray-100 text-black rounded p-3 my-2">
        {JSON.stringify(hello, null, 2)}
      </pre>

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      <hr className="my-4" />
    </div>
  );
}