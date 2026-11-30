"use client";

import { useState } from "react";

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");

  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const symbols: Record<string, string> = {
    add: "+",
    subtract: "-",
    multiply: "×",
    divide: "÷",
  };

  const calculate = async (selectedOperation: string) => {
    setError("");
    setResult("");

    try {
      const params = new URLSearchParams({
        a,
        b,
        operation: selectedOperation,
      });

      const response = await fetch(
        `/api/lab5/calculator?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error);
        return;
      }

      setResult(
        `${data.a} ${symbols[data.operation]} ${data.b} = ${data.result}`
      );
    } catch {
      setError("Unable to connect to the server");
    }
  };

  return (
    <div id="wd-nextjs-calculator">
      <h3 className="text-xl font-semibold mb-3">
        Calculator (Next.js Web API)
      </h3>

      <div className="flex flex-col gap-3">

        {/* First number */}
        <label htmlFor="wd-calculator-a">A:</label>
        <input
          id="wd-calculator-a"
          type="number"
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="border rounded p-2"
        />

        {/* Second number */}
        <label htmlFor="wd-calculator-b">B:</label>
        <input
          id="wd-calculator-b"
          type="number"
          value={b}
          onChange={(e) => setB(e.target.value)}
          className="border rounded p-2"
        />

        {/* Operation */}
        <label htmlFor="wd-calculator-operation">
          Operation:
        </label>

        <select
          id="wd-calculator-operation"
          value={operation}
          onChange={(e) => {
            const selected = e.target.value;
            setOperation(selected);
            calculate(selected);
          }}
          className="border rounded p-2"
        >
          <option value="add">Add</option>
          <option value="subtract">Subtract</option>
          <option value="multiply">Multiply</option>
          <option value="divide">Divide</option>
        </select>

        {/* Calculate button */}
        <button
          id="wd-calculator-calculate"
          onClick={() => calculate(operation)}
          className="bg-blue-600 text-white rounded p-2"
        >
          Calculate
        </button>

        {/* Result */}
        <input
          id="wd-calculator-result"
          className="border rounded p-2 bg-gray-100 text-black"
          value={result}
          readOnly
        />

        {/* Error */}
        {error && (
          <p
            id="wd-calculator-error"
            className="text-red-600"
          >
            {error}
          </p>
        )}

      </div>

      <hr className="my-4" />
    </div>
  );
}