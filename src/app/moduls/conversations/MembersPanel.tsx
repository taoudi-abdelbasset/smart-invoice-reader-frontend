import { useState } from "react";
import { toDate } from "../../tools/date";
import type { AgentOption, Member } from "./types";

type Props = {
  members: Member[];
  agents: AgentOption[];
  isOwner: boolean;
  canAddAgent: boolean;
  onAddAgent: (agentMateId: string) => void;
  onRemove: (memberId: string) => void;
};

export default function MembersPanel({
  members,
  agents,
  isOwner,
  canAddAgent,
  onAddAgent,
  onRemove,
}: Props) {
  const [selected, setSelected] = useState("");
  const available = agents.filter(
    (a) => !members.some((m) => m.agent_mate_id === a.id),
  );

  return (
    <div className="small">
      <ul className="list-group list-group-flush mb-2">
        {members.map((m) => (
          <li
            key={m.id}
            className="list-group-item d-flex justify-content-between align-items-center px-0"
          >
            <div>
              <span className="fw-semibold">{m.name}</span>{" "}
              <span className="text-muted">@{m.handle}</span>{" "}
              <span
                className={`badge ${m.member_type === "agent" ? "text-bg-dark" : "text-bg-secondary"}`}
              >
                {m.member_type === "agent" ? "agent" : "user"}
              </span>{" "}
              {m.role === "owner" && (
                <span className="badge text-bg-warning">owner</span>
              )}
              <div className="text-muted">
                joined {toDate(m.joined_at)?.toLocaleDateString() ?? "-"}
              </div>
            </div>
            {isOwner && m.role !== "owner" && (
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => {
                  if (window.confirm(`Remove ${m.name}?`)) onRemove(m.id);
                }}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>

      {canAddAgent && (
        <div className="input-group input-group-sm">
          <select
            className="form-select"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">Add an agent...</option>
            {available.map((a) => (
              <option key={a.id} value={a.id}>
                {a.agent_name} (@{a.agent_id})
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            disabled={!selected}
            onClick={() => {
              onAddAgent(selected);
              setSelected("");
            }}
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}
