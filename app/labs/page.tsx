import Link from "next/link";

export default function Labs() {
    return (
    <div id="wd-labs">
        <h1>Labs</h1>
        <ul>
            <li>
                <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
            </li>
            <li>
                <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
            </li>
            <li>
                <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
            </li>
            <li>
                <Link href="/labs/lab4">Lab 4: Client State</Link>
            </li>
            <li>
                <Link href="/labs/lab5">Lab 5</Link>
            </li>
            <li>
                <Link href="/labs/lab6">Lab 6</Link>
            </li>
            <li>
                <a
                    href="https://github.com/mhi11/webdev-client"
                    id="wd-github"
                    target="_blank"
                    rel="noreferrer"
                >
                    Github
                </a>
            </li>
            <li>
                <a
                    id="wd-github-server"
                    href="https://github.com/mhi11/webdev-server"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Node Server GitHub Repository
                </a>
            </li>

            <li>
                <a
                    id="wd-render"
                    href={process.env.NEXT_PUBLIC_HTTP_SERVER}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Render Server
                </a>
            </li>
        </ul>
    </div>
  );
}