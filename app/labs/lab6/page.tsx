import Connection from "./Connection";
import Lab6Todos from "./Todos";
import Lab6Users from "./Users";

export default function Lab6() {
  const HTTP_SERVER =
    process.env.NEXT_PUBLIC_HTTP_SERVER ||
    "http://localhost:4000";

  return (
    <div id="wd-lab6" className="p-4">
      <h2 className="mb-3 text-2xl font-bold">
        Lab 6
      </h2>

      <p className="mb-3">
        Programming MongoDB with Mongoose
      </p>

      <a
        href={HTTP_SERVER}
        className="text-blue-600 underline"
        target="_blank"
        rel="noreferrer"
      >
        Node Server
      </a>

      <br />

      <a
        href={`${HTTP_SERVER}/lab6/status`}
        className="text-blue-600 underline"
        target="_blank"
        rel="noreferrer"
      >
        MongoDB Connection Status API
      </a>

      <hr className="my-5" />

      <Connection />
      <Lab6Todos />
      <Lab6Users />
    </div>
  );
}