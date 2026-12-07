
"use client";

import { useEffect } from "react";

import {
  useEditor,
  EditorContent,
} from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";

import {
  FaBold,
  FaItalic,
  FaStrikethrough,
  FaListUl,
  FaListOl,
  FaQuoteRight,
  FaCode,
  FaUndo,
  FaRedo,
} from "react-icons/fa";

import type { ReactNode } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  minHeight?: number;
  label?: string;
}

function ToolbarButton({
  children,
  title,
  active = false,
  disabled = false,
  onClick,
}: {
  children: ReactNode;
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex min-h-8 min-w-8 items-center justify-center rounded px-2 py-1.5 text-sm disabled:opacity-40 ${
        active
          ? "bg-neutral-300 text-neutral-900"
          : "text-neutral-700 hover:bg-neutral-200"
      }`}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({
  value,
  onChange,
  minHeight = 150,
  label = "Rich text editor",
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],

    content: value || "",

    immediatelyRender: false,

    shouldRerenderOnTransaction: true,

    editorProps: {
      attributes: {
        class:
          "outline-none p-3 [&_p]:mb-2 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-neutral-300 [&_blockquote]:pl-4 [&_pre]:rounded [&_pre]:bg-neutral-100 [&_pre]:p-3",

        style: `min-height: ${minHeight}px`,

        "aria-label": label,
      },
    },

    onUpdate: ({ editor }) => {
      onChange(
        editor.isEmpty
          ? ""
          : editor.getHTML()
      );
    },
  });

  useEffect(() => {
    if (!editor) return;

    const currentValue = editor.isEmpty
      ? ""
      : editor.getHTML();

    if (currentValue !== value) {
      editor.commands.setContent(
        value || "",
        { emitUpdate: false }
      );
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div
        className="rounded border border-neutral-300 bg-white p-3 text-neutral-500"
        style={{ minHeight }}
      >
        Loading editor...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded border border-neutral-300 bg-white">

      {/* Formatting toolbar */}

      <div className="flex flex-wrap items-center gap-1 border-b border-neutral-300 bg-neutral-100 p-2">

        <select
          aria-label="Paragraph style"
          className="mr-2 rounded border border-neutral-300 bg-white px-2 py-1 text-sm"
          value={
            editor.isActive("heading", {
              level: 1,
            })
              ? "h1"
              : editor.isActive("heading", {
                    level: 2,
                  })
                ? "h2"
                : editor.isActive("heading", {
                      level: 3,
                    })
                  ? "h3"
                  : "paragraph"
          }
          onChange={(e) => {
            const style = e.target.value;

            if (style === "h1") {
              editor
                .chain()
                .focus()
                .setHeading({ level: 1 })
                .run();
            } else if (style === "h2") {
              editor
                .chain()
                .focus()
                .setHeading({ level: 2 })
                .run();
            } else if (style === "h3") {
              editor
                .chain()
                .focus()
                .setHeading({ level: 3 })
                .run();
            } else {
              editor
                .chain()
                .focus()
                .setParagraph()
                .run();
            }
          }}
        >
          <option value="paragraph">
            Paragraph
          </option>

          <option value="h1">
            Heading 1
          </option>

          <option value="h2">
            Heading 2
          </option>

          <option value="h3">
            Heading 3
          </option>
        </select>

        <ToolbarButton
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleBold()
              .run()
          }
        >
          <FaBold />
        </ToolbarButton>

        <ToolbarButton
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleItalic()
              .run()
          }
        >
          <FaItalic />
        </ToolbarButton>

        <ToolbarButton
          title="Strikethrough"
          active={editor.isActive("strike")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleStrike()
              .run()
          }
        >
          <FaStrikethrough />
        </ToolbarButton>

        <div className="mx-1 h-6 border-l border-neutral-300" />

        <ToolbarButton
          title="Bulleted list"
          active={editor.isActive("bulletList")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleBulletList()
              .run()
          }
        >
          <FaListUl />
        </ToolbarButton>

        <ToolbarButton
          title="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleOrderedList()
              .run()
          }
        >
          <FaListOl />
        </ToolbarButton>

        <ToolbarButton
          title="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleBlockquote()
              .run()
          }
        >
          <FaQuoteRight />
        </ToolbarButton>

        <ToolbarButton
          title="Code block"
          active={editor.isActive("codeBlock")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleCodeBlock()
              .run()
          }
        >
          <FaCode />
        </ToolbarButton>

        <div className="mx-1 h-6 border-l border-neutral-300" />

        <ToolbarButton
          title="Undo"
          disabled={!editor.can().undo()}
          onClick={() =>
            editor
              .chain()
              .focus()
              .undo()
              .run()
          }
        >
          <FaUndo />
        </ToolbarButton>

        <ToolbarButton
          title="Redo"
          disabled={!editor.can().redo()}
          onClick={() =>
            editor
              .chain()
              .focus()
              .redo()
              .run()
          }
        >
          <FaRedo />
        </ToolbarButton>
      </div>

      {/* Editable content */}

      <EditorContent editor={editor} />
    </div>
  );
}
