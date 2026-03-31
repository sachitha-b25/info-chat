import { useState } from "react";

export default function ChatInputBox({ onSend }) {
  const [text, setText] = useState("");

  return (
    <div className="max-w-3xl mx-auto flex gap-3">

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste article, headline, or content..."
        className="flex-1 border rounded-xl p-3 text-gray-900"
      />

      <button
        onClick={() => {
          onSend(text);
          setText("");
        }}
        className="bg-blue-600 text-white px-4 rounded-xl"
      >
        Send
      </button>
    </div>
  );
}

 