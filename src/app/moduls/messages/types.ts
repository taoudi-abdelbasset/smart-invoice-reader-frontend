export type MessageRole = "user" | "agent" | "system";

export type Message = {
  id: string;
  conversation_id: string;
  role: MessageRole;
  content: string | null;
  sender_user_id: string | null;
  sender_agent_mate_id: string | null;
  sender_name: string | null;
  mentions: unknown[] | null;
  file_id: string | null;
  created_at: string;
};

export type TaskStatus =
  | "queued"
  | "running"
  | "awaiting_approval"
  | "done"
  | "cancelled"
  | "failed";

export type AgentTask = {
  id: string;
  agent_mate_id: string;
  agent_name: string | null;
  status: TaskStatus;
  depth: number;
  error: string | null;
  created_at: string | null;
};