import ResultCard from "./ResultCard";

export default function ChatMessageList({ messages, loading }) {
  return (
    <div className="max-w-3xl mx-auto space-y-4">

      {messages.map((msg, i) => {
        if (msg.type === "user") {
          return (
            <div key={i} className="text-right">
              <div className="inline-block bg-blue-600 text-white p-3 rounded-xl">
                {msg.text}
              </div>
            </div>
          );
        }

        if (msg.type === "result") {
          return <ResultCard key={i} data={msg.data} />;
        }

        if (msg.type === "error") {
          return <div key={i}>⚠ {msg.text}</div>;
        }

        return null;
      })}

      {loading && (
        <div className="text-gray-500 text-sm">Analyzing...</div>
      )}

    </div>
  );
}