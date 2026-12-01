export type Visibility = "private" | "public";

export type Conversation = {
  session_id: string;
  user_id: string; // owner
  title: string | null;
  visibility: Visibility;
  default_agent_id: string | null;
  created_at: string | null;
};

export type PublicConversation = {
  session_id: string;
  title: string | null;
  owner_username: string | null;
  member_count: number;
  is_member: boolean;
  created_at: string | null;
};

export type Member = {
  id: string;
  member_type: "user" | "agent";
  role: "owner" | "member";
  user_id: string | null;
  agent_mate_id: string | null;
  name: string | null;
  handle: string | null;
  joined_at: string | null;
};

export type AgentOption = {
  id: string;
  agent_name: string;
  agent_id: string;
  desc: string;
};

export type NewConversation = {
  title: string;
  visibility: Visibility;
  default_agent_id: string | null;
};