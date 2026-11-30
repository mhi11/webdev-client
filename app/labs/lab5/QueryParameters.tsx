"use client";

import { useState } from "react";

export default function QueryParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const CALCULATOR_API = `${HTTP_SERVER}/lab5/calculator`;

  const [a, setA] = useState("34");
  const [b, setB] = useState("23");

  return (
    <div id="wd-query-parameters">
      <h3 className="text-xl font-semibold">
        Query Parameters
      </h3>

      <div className="flex gap-2 my-2">
        <input
          id="wd-query-parameter-a"
          type="number"
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="border rounded p-2 w-full"
        />

        <input
          id="wd-query-parameter-b"
          type="number"
          value={b}
          onChange={(e) => setB(e.target.value)}
          className="border rounded p-2 w-full"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          id="wd-query-parameter-add"
          href={`${CALCULATOR_API}?operation=add&a=${a}&b=${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Add {a} + {b}
        </a>

        <a
          id="wd-query-parameter-subtract"
          href={`${CALCULATOR_API}?operation=subtract&a=${a}&b=${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Subtract {a} - {b}
        </a>

        <a
          id="wd-query-parameter-multiply"
          href={`${CALCULATOR_API}?operation=multiply&a=${a}&b=${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Multiply {a} × {b}
        </a>

        <a
          id="wd-query-parameter-divide"
          href={`${CALCULATOR_API}?operation=divide&a=${a}&b=${b}`}
          className="bg-blue-600 text-white rounded px-3 py-2"
        >
          Divide {a} ÷ {b}
        </a>
      </div>
      <hr className="my-4" />
    </div>
  );
}