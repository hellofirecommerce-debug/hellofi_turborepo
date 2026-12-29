// components/RichTextEditor.tsx
"use client";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useEffect, useRef } from "react";

interface Props {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /**
   * Optional. When given, images can be uploaded from the computer (Upload tab,
   * paste or drag & drop). Must upload the file and return its public URL.
   * Without it, images can only be added by URL (as before).
   */
  uploadFile?: (file: File) => Promise<string>;
  minHeight?: number;
  /** Optional. Fixed height in px: longer content scrolls inside the editor. */
  height?: number;
}

export function RichTextEditor({
  content,
  onChange,
  uploadFile,
  minHeight = 100,
  height,
}: Props) {
  // the editor is created once → always call the latest uploadFile
  const uploadFileRef = useRef(uploadFile);
  uploadFileRef.current = uploadFile;
  const editor = useCreateBlockNote(
    uploadFile
      ? { uploadFile: (file: File) => uploadFileRef.current!(file) }
      : {},
  );
  const lastSyncedContent = useRef<string | null>(null);

  useEffect(() => {
    if (!editor) return;
    // ── Skip if this content is already what's loaded (avoids overwriting user's edits) ──
    if (content === lastSyncedContent.current) return;

    (async () => {
      const blocks = content ? await editor.tryParseHTMLToBlocks(content) : [];
      editor.replaceBlocks(editor.document, blocks);
      lastSyncedContent.current = content;
    })();
  }, [editor, content]);

  return (
    <div className="border border-gray-300 rounded-md overflow-hidden bg-white focus-within:ring-[3px] focus-within:border-[rgb(33,76,123)] focus-within:ring-[rgb(33,76,123)]/25">
      <div style={height ? { height, overflowY: "auto" } : undefined}>
        <BlockNoteView
          editor={editor}
          theme="light"
          className="p-4 bg-white [&_.bn-editor]:bg-white"
          style={{ minHeight: height ?? minHeight }}
          onChange={async () => {
            const html = await editor.blocksToHTMLLossy(editor.document);
            lastSyncedContent.current = html;
            onChange(html);
          }}
        />
      </div>
    </div>
  );
}
