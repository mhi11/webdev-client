"use client";

import { useState } from "react";

export default function PathParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

  const [a, setA] = useState("34");
  const [b, setB] = useState("23");

  return (
    <div id="wd-path-parameters">
      <h3 className="text-xl font-semibold">
        Path Parameters
      </h3>

      <div className="flex gap-2 my-2">
        <input
          id="wd-path-parameter-a"
          type="number"
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="border rounded p-2 w-full"
        />

        <input
          id="wd-path-parameter-b"
          type="number"
          value={b}
          onChange={(e) => setB(e.target.value)}
          className="border rounded p-2 w-full"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          id="wd-path-parameter-add"
          href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Add {a} + {b}
        </a>

        <a
          id="wd-path-parameter-subtract"
          href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Subtract {a} - {b}
        </a>

        <a
          id="wd-path-parameter-multiply"
          href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Multiply {a} × {b}
        </a>

        <a
          id="wd-path-parameter-divide"
          href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Divide {a} ÷ {b}
        </a>
      </div>
      <hr className="my-4" />
    </div>
  );
}