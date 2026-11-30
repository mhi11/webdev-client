"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");

  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };

  useEffect(() => {
    const fetchWelcomeOnLoad = async () => {
      const message = await client.fetchWelcomeMessage();
      setWelcomeOnLoad(message);
    };

    fetchWelcomeOnLoad();
  }, []);

  return (
    <div id="wd-http-client">
      <h3 className="text-xl font-semibold">
        HTTP Client
      </h3>

      <h4 className="font-semibold mt-3">
        Requesting on Click
      </h4>

      <button
        id="wd-fetch-welcome"
        onClick={fetchWelcomeOnClick}
        className="bg-blue-600 text-white rounded px-3 py-2"
      >
        Fetch Welcome
      </button>

      <p className="my-2">
        Response from server: <b>{welcomeOnClick}</b>
      </p>

      <h4 className="font-semibold mt-3">
        Requesting on Load
      </h4>

      <p className="my-2">
        Response from server: <b>{welcomeOnLoad}</b>
      </p>

      <hr className="my-4" />
    </div>
  );
}