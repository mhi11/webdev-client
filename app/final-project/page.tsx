import Link from "next/link";
import {
  FaGithub,
  FaExternalLinkAlt,
  FaArrowLeft,
} from "react-icons/fa";

export default function FinalProjectPage() {
  return (
    <main className="min-h-screen bg-neutral-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-red-700 hover:underline"
        >
          <FaArrowLeft />
          Return to Kambaz
        </Link>

        <div className="rounded-lg border border-neutral-200 bg-white p-8 shadow-sm">

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-red-700">
            Final Project
          </p>

          <h1 className="mb-3 text-3xl font-bold">
            Kambaz Quizzes
          </h1>

          <p className="mb-6 text-neutral-600">
            Northeastern University | Web Development
          </p>

          <p className="mb-8 text-neutral-700">
            Kambaz Quizzes extends the Kambaz learning
            management system with quiz creation,
            editing, publishing, faculty previews,
            student quiz taking, automatic grading,
            and persistent quiz results.
          </p>

          {/* Team Members */}

          <section className="mb-8 border-t border-neutral-200 pt-6">
            <h2 className="mb-4 text-xl font-semibold">
              Team Members
            </h2>

            <div className="rounded-md border border-neutral-200 p-4">
              <p className="text-lg font-semibold">
                Maximilian Hill
              </p>

              <p className="text-neutral-600">
                Section: 1
              </p>

              <p className="mt-1 text-sm text-neutral-500">
                Individual Project
              </p>
            </div>
          </section>

          {/* GitHub Repositories */}

          <section className="mb-8 border-t border-neutral-200 pt-6">
            <h2 className="mb-4 text-xl font-semibold">
              GitHub Repositories
            </h2>

            <div className="space-y-3">

              <a
                href="https://github.com/mhi11/webdev-client/tree/final"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-md border border-neutral-200 p-4 hover:bg-neutral-50"
              >
                <FaGithub className="text-2xl" />

                <div>
                  <p className="font-semibold">
                    Frontend Repository
                  </p>

                  <p className="text-sm text-neutral-500">
                    Next.js, React, TypeScript, Tailwind CSS
                  </p>
                </div>

                <FaExternalLinkAlt className="ml-auto text-neutral-500" />
              </a>

              <a
                href="https://github.com/mhi11/webdev-server/tree/final"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-md border border-neutral-200 p-4 hover:bg-neutral-50"
              >
                <FaGithub className="text-2xl" />

                <div>
                  <p className="font-semibold">
                    Backend Repository
                  </p>

                  <p className="text-sm text-neutral-500">
                    Node.js, Express, MongoDB, Mongoose
                  </p>
                </div>

                <FaExternalLinkAlt className="ml-auto text-neutral-500" />
              </a>

            </div>
          </section>

          {/* Live Deployments */}

          <section className="border-t border-neutral-200 pt-6">
            <h2 className="mb-4 text-xl font-semibold">
              Live Deployments
            </h2>

            <div className="space-y-3">

              <Link
                href="/"
                className="flex items-center gap-3 rounded-md border border-neutral-200 p-4 hover:bg-neutral-50"
              >
                <div>
                  <p className="font-semibold">
                    Kambaz Application
                  </p>

                  <p className="text-sm text-neutral-500">
                    Frontend hosted on Vercel
                  </p>
                </div>

                <FaExternalLinkAlt className="ml-auto text-neutral-500" />
              </Link>

              <a
                href="https://webdev-server-final-8yug.onrender.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-md border border-neutral-200 p-4 hover:bg-neutral-50"
              >
                <div>
                  <p className="font-semibold">
                    Backend Server
                  </p>

                  <p className="text-sm text-neutral-500">
                    Express API hosted on Render
                  </p>
                </div>

                <FaExternalLinkAlt className="ml-auto text-neutral-500" />
              </a>

            </div>
          </section>

        </div>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Northeastern University — Fall 2026
        </p>

      </div>
    </main>
  );
}