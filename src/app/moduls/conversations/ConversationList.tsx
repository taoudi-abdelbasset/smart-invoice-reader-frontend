import { useState, type FormEvent } from "react";
import { toDate } from "../../tools/date";
import type {
  AgentOption,
  Conversation,
  NewConversation,
  PublicConversation,
  Visibility,
} from "./types";

type Props = {
  conversations: Conversation[];
  publicList: PublicConversation[];
  agents: AgentOption[];
  activeSessionId: string | null;
  currentUserId: string | undefined;
  onSelect: (session_id: string) => void;
  onCreate: (data: NewConversation) => void;
  onDelete: (session_id: string) => void;
  onLeave: (session_id: string) => void;
  onJoin: (session_id: string) => void;
  onOpenPublic: () => void;
};

export default function ConversationList({
  conversations,
  publicList,
  agents,
  activeSessionId,
  currentUserId,
  onSelect,
  onCreate,
  onDelete,
  onLeave,
  onJoin,
  onOpenPublic,
}: Props) {
  const [tab, setTab] = useState<"mine" | "public">("mine");
  const [title, setTitle] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [agentId, setAgentId] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    onCreate({
      title: clean,
      visibility,
      default_agent_id: agentId || null,
    });
    setTitle("");
  }

  function openTab(next: "mine" | "public") {
    setTab(next);
    if (next === "public") onOpenPublic();
  }

  return (
    <div className="card shadow-sm h-100">
      <div className="card-header bg-white">
        <ul className="nav nav-pills nav-fill mb-2 small">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link py-1 ${tab === "mine" ? "active" : ""}`}
              onClick={() => openTab("mine")}
            >
              My chats
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link py-1 ${tab === "public" ? "active" : ""}`}
              onClick={() => openTab("public")}
            >
              Public
            </button>
          </li>
        </ul>

        {tab === "mine" && (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-1">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="New conversation title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="input-group input-group-sm">
              <select
                className="form-select"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as Visibility)}
              >
                <option value="private">🔒 Private</option>
                <option value="public">🌐 Public</option>
              </select>
              <select
                className="form-select"
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                title="Default agent"
              >
                <option value="">No agent</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.agent_name}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="btn btn-primary btn-sm"
              type="submit"
              disabled={!title.trim()}
            >
              Create
            </button>
          </form>
        )}
      </div>

      <div className="list-group list-group-flush overflow-auto flex-grow-1">
        {tab === "mine" && (
          <>
            {conversations.length === 0 && (
              <p className="text-muted text-center small my-4">
                No conversations yet
              </p>
            )}

            {conversations.map((c) => {
              const active = c.session_id === activeSessionId;
              const isOwner = c.user_id === currentUserId;
              const name = c.title ?? "Untitled";
              return (
                <div
                  key={c.session_id}
                  role="button"
                  onClick={() => onSelect(c.session_id)}
                  className={`list-group-item list-group-item-action d-flex justify-content-between align-items-start ${
                    active ? "active" : ""
                  }`}
                >
                  <div className="me-2 text-truncate">
                    <div className="fw-semibold text-truncate">
                      {c.visibility === "public" ? "🌐" : "🔒"} {name}
                    </div>
                    <small className={active ? "text-white-50" : "text-muted"}>
                      {toDate(c.created_at)?.toLocaleDateString()}
                    </small>
                  </div>
                  {isOwner ? (
                    <button
                      type="button"
                      aria-label="Delete"
                      className={`btn-close ${active ? "btn-close-white" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete "${name}"?`))
                          onDelete(c.session_id);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary py-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Leave "${name}"?`))
                          onLeave(c.session_id);
                      }}
                    >
                      Leave
                    </button>
                  )}
                </div>
              );
            })}
          </>
        )}

        {tab === "public" && (
          <>
            {publicList.length === 0 && (
              <p className="text-muted text-center small my-4">
                No public conversations
              </p>
            )}

            {publicList.map((c) => (
              <div
                key={c.session_id}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <div className="me-2 text-truncate">
                  <div className="fw-semibold text-truncate">
                    🌐 {c.title ?? "Untitled"}
                  </div>
                  <small className="text-muted">
                    by {c.owner_username ?? "?"} · {c.member_count} member
                    {c.member_count === 1 ? "" : "s"}
                  </small>
                </div>
                {c.is_member ? (
                  <button
                    className="btn btn-sm btn-outline-primary py-0"
                    onClick={() => {
                      onSelect(c.session_id);
                      setTab("mine");
                    }}
                  >
                    Open
                  </button>
                ) : (
                  <button
                    className="btn btn-sm btn-primary py-0"
                    onClick={() => {
                      onJoin(c.session_id);
                      setTab("mine");
                    }}
                  >
                    Join
                  </button>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
