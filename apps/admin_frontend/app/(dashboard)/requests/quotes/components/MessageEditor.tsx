"use client";
// Small editor for a mail: bold, italic, underline and lists.
import React, { useEffect, useRef } from "react";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";

/** lists look like lists (Tailwind removes the bullets) */
export const messageClass =
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2";

const TOOLS = [
  { command: "bold", label: "Bold", icon: Bold },
  { command: "italic", label: "Italic", icon: Italic },
  { command: "underline", label: "Underline", icon: Underline },
  { command: "insertUnorderedList", label: "Bullet list", icon: List },
  { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
];

interface Props {
  placeholder: string;
  onChange: (html: string, text: string) => void;
}

export const MessageEditor: React.FC<Props> = ({ placeholder, onChange }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand("styleWithCSS", false, "false"); // <b>, not a style
    ref.current?.focus();
  }, []);

  const report = () => {
    const el = ref.current;
    if (!el) return;
    const text = el.innerText.replace(/\s+/g, " ").trim();
    // a removed text leaves an empty <p><br></p>, which hides the placeholder
    if (!text && !el.querySelector("li")) el.innerHTML = "";
    onChange(el.innerHTML, text);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-300 focus-within:border-[rgb(33,76,123)]">
      <div className="flex gap-1 border-b border-gray-200 bg-gray-50 p-1.5">
        {TOOLS.map(({ command, label, icon: Icon }) => (
          <button
            key={command}
            type="button"
            title={label}
            aria-label={label}
            // keep the selected text selected
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              ref.current?.focus();
              document.execCommand(command);
              report();
            }}
            className="rounded p-1.5 text-gray-700 hover:bg-gray-200"
          >
            <Icon size={16} />
          </button>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Message"
        data-placeholder={placeholder}
        onInput={report}
        onPaste={(e) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, text);
        }}
        className={`h-56 overflow-y-auto break-words p-3 text-sm text-gray-900 outline-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)] ${messageClass}`}
      />
    </div>
  );
};
