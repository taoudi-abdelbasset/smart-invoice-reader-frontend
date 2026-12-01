import http from "../../tools/http";
import type {
  AgentOption,
  Conversation,
  Member,
  NewConversation,
  PublicConversation,
} from "./types";

export const conversationService = {
  getAll: () => http<Conversation[]>("conversations/"),
  getPublic: () => http<PublicConversation[]>("conversations/public"),

  create: (data: NewConversation) =>
    http<Conversation>("conversations/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  remove: (id: string) =>
    http<void>(`conversations/${id}`, { method: "DELETE" }),

  join: (id: string) =>
    http<Conversation>(`conversations/${id}/join`, { method: "POST" }),

  leave: (id: string) =>
    http<void>(`conversations/${id}/leave`, { method: "POST" }),

  members: (id: string) => http<Member[]>(`conversations/${id}/members`),

  addAgent: (id: string, agentMateId: string) =>
    http<Member[]>(`conversations/${id}/agents`, {
      method: "POST",
      body: JSON.stringify({ agent_mate_id: agentMateId }),
    }),

  removeMember: (id: string, memberId: string) =>
    http<void>(`conversations/${id}/members/${memberId}`, {
      method: "DELETE",
    }),

  // list of agents for the dropdowns (change the path if your router differs)
  listAgents: () => http<AgentOption[]>("agents/"),
};