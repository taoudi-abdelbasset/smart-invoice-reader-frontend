import {
  Children,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import type { AgentTask, Message } from "./types";
import FileUpload from "../files/FileUpload";
import { toDate } from "../../tools/date";

type Props = {
  messages: Message[];
  activeTasks: AgentTask[];
  sending: boolean;
  currentUserId: string | undefined;
  onSend: (content: string) => Promise<void>;
  onUpload: (file: File) => Promise<void>;
  onStop: () => void;
};

function parseError(content: string): string | null {
  try {
    const obj = JSON.parse(content);
    if (obj?.error) return obj.error.message ?? "Unknown error";
  } catch {
    /* not JSON */
  }
  return null;
}

function formatTime(iso: string) {
  return (
    toDate(iso)?.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }) ?? ""
  );
}

// highlight @mentions inside plain text children
function withMentions(children: ReactNode): ReactNode {
  return Children.map(children, (child) =>
    typeof child === "string"
      ? child.split(/(@[A-Za-z0-9_]+)/g).map((part, i) =>
          part.startsWith("@") ? (
            <span key={i} className="fw-semibold text-decoration-underline">
              {part}
            </span>
          ) : (
            part
          ),
        )
      : child,
  );
}

function Avatar({ name, agent }: { name: string | null; agent: boolean }) {
  const label = (name ?? "?").trim().charAt(0).toUpperCase() || "?";
  let hue = 0;
  for (const ch of name ?? "") hue = (hue * 31 + ch.charCodeAt(0)) % 360;
  return (
    <div
      className="rounded-circle text-white d-flex align-items-center justify-content-center flex-shrink-0"
      style={{
        width: 32,
        height: 32,
        fontSize: 13,
        background: `hsl(${hue} 55% ${agent ? 32 : 45}%)`,
      }}
      title={name ?? ""}
    >
      {label}
    </div>
  );
}

export default function ChatWindow({
  messages,
  activeTasks,
  sending,
  currentUserId,
  onSend,
  onUpload,
  onStop,
}: Props) {
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeTasks.length]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    const content = text;
    setText("");
    await onSend(content);
  }

  const workingNames = [
    ...new Set(activeTasks.map((t) => t.agent_name ?? "An agent")),
  ];

  return (
    <div className="d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
      <div className="flex-grow-1 overflow-auto bg-light border rounded p-3 mb-2 d-flex flex-column gap-3">
        {messages.length === 0 && (
          <div className="m-auto text-muted text-center">
            <div className="fs-1">💬</div>
            Say hello, tag an agent with @, or upload an invoice
          </div>
        )}

        {messages.map((m) => {
          const content = m.content ?? "";

          if (m.role === "system") {
            return (
              <div
                key={m.id}
                className="text-center text-muted fst-italic"
                style={{ fontSize: 12 }}
              >
                {content}
              </div>
            );
          }

          const isAgent = m.role === "agent";
          const mine = !isAgent && m.sender_user_id === currentUserId;
          const errorMessage = isAgent ? parseError(content) : null;
          const bodyText = m.file_id ? `📎 ${content}` : content;

          return (
            <div
              key={m.id}
              className={`d-flex gap-2 ${mine ? "justify-content-end" : "justify-content-start"}`}
            >
              {!mine && <Avatar name={m.sender_name} agent={isAgent} />}

              <div style={{ maxWidth: "75%" }}>
                {!mine && (
                  <div className="small fw-semibold mb-1">
                    {m.sender_name ?? "Unknown"}{" "}
                    {isAgent && (
                      <span className="badge text-bg-dark fw-normal">
                        agent
                      </span>
                    )}
                  </div>
                )}

                {errorMessage ? (
                  <div className="alert alert-warning py-2 px-3 mb-1 small">
                    <strong>⚠ Agent error:</strong> {errorMessage}
                  </div>
                ) : (
                  <div
                    className={`px-3 py-2 shadow-sm ${
                      mine
                        ? "bg-primary text-white rounded-4 rounded-top-end-0"
                        : "bg-white border rounded-4 rounded-top-start-0"
                    }`}
                    style={{ wordBreak: "break-word" }}
                  >
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => (
                          <p className="mb-2">{withMentions(children)}</p>
                        ),
                        li: ({ children }) => <li>{withMentions(children)}</li>,
                        ul: ({ children }) => (
                          <ul className="mb-2 ps-3">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="mb-2 ps-3">{children}</ol>
                        ),
                        code: ({ children }) => (
                          <code className="bg-light text-dark px-1 rounded">
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {bodyText}
                    </ReactMarkdown>
                  </div>
                )}

                <div
                  className={`text-muted mt-1 ${mine ? "text-end" : "text-start"}`}
                  style={{ fontSize: 11 }}
                >
                  {formatTime(m.created_at)}
                </div>
              </div>
            </div>
          );
        })}

        {workingNames.length > 0 && (
          <div className="d-flex align-items-center gap-2 text-muted small">
            <span className="spinner-grow spinner-grow-sm" />
            <span>
              {workingNames.join(", ")} {workingNames.length > 1 ? "are" : "is"}{" "}
              working...
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger py-0 ms-2"
              onClick={onStop}
            >
              Stop
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form className="d-flex gap-2" onSubmit={handleSubmit}>
        <FileUpload onUpload={onUpload} />
        <input
          className="form-control"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message, or @agent to ask an agent..."
        />
        <button
          className="btn btn-primary px-4"
          type="submit"
          disabled={sending || !text.trim()}
        >
          Send
        </button>
      </form>
    </div>
  );
}
