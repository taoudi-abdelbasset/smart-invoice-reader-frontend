import { useCallback, useEffect, useState } from "react";
import { conversationService } from "./conversationService";
import type {
  AgentOption,
  Conversation,
  NewConversation,
  PublicConversation,
} from "./types";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [publicList, setPublicList] = useState<PublicConversation[]>([]);
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    conversationService
      .getAll()
      .then(setConversations)
      .catch(() => setError("Could not load conversations"))
      .finally(() => setLoading(false));
    conversationService
      .listAgents()
      .then(setAgents)
      .catch(() => {
        /* the agent dropdown just stays empty */
      });
  }, []);

  const reloadPublic = useCallback(async () => {
    try {
      setPublicList(await conversationService.getPublic());
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  const createConversation = async (data: NewConversation) => {
    try {
      const created = await conversationService.create(data);
      setConversations((prev) => [created, ...prev]);
      setActiveSessionId(created.session_id);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const deleteConversation = async (sessionId: string) => {
    try {
      await conversationService.remove(sessionId);
      setConversations((prev) => prev.filter((c) => c.session_id !== sessionId));
      setActiveSessionId((cur) => (cur === sessionId ? null : cur));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const joinConversation = async (sessionId: string) => {
    try {
      await conversationService.join(sessionId);
      setConversations(await conversationService.getAll());
      await reloadPublic();
      setActiveSessionId(sessionId);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const leaveConversation = async (sessionId: string) => {
    try {
      await conversationService.leave(sessionId);
      setConversations((prev) => prev.filter((c) => c.session_id !== sessionId));
      setActiveSessionId((cur) => (cur === sessionId ? null : cur));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const activeConversation =
    conversations.find((c) => c.session_id === activeSessionId) ?? null;

  return {
    conversations,
    publicList,
    agents,
    activeSessionId,
    activeConversation,
    loading,
    error,
    selectConversation: setActiveSessionId,
    reloadPublic,
    createConversation,
    deleteConversation,
    joinConversation,
    leaveConversation,
  };
}