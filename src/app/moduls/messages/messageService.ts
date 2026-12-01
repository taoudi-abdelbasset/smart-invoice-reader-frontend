import http from "../../tools/http";
import type { AgentTask, Message } from "./types";

export const messageService = {
  // oldest first; pass `after` (last message id) to get only newer ones
  list: (sessionId: string, after?: string) => {
    const q = new URLSearchParams({ limit: "200" });
    if (after) q.set("after", after);
    return http<Message[]>(`messages/${sessionId}?${q.toString()}`);
  },

  send: (sessionId: string, content: string) =>
    http<Message>(`messages/${sessionId}/new`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  tasks: (sessionId: string) =>
    http<AgentTask[]>(`messages/${sessionId}/tasks`),

  stop: (sessionId: string) =>
    http<{ cancelled: number }>(`messages/${sessionId}/stop`, {
      method: "POST",
    }),
};
