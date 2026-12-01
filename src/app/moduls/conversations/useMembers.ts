import { useCallback, useEffect, useState } from "react";
import { conversationService } from "./conversationService";
import type { Member } from "./types";

// refreshKey: change it (for example the last message id) to reload the list
export function useMembers(sessionId: string | null, refreshKey?: string) {
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!sessionId) {
      setMembers([]);
      return;
    }
    try {
      setMembers(await conversationService.members(sessionId));
    } catch {
      /* keep the old list, try again next time */
    }
  }, [sessionId]);

  useEffect(() => {
    reload();
  }, [reload, refreshKey]);

  const addAgent = async (agentMateId: string) => {
    if (!sessionId) return;
    try {
      setMembers(await conversationService.addAgent(sessionId, agentMateId));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const removeMember = async (memberId: string) => {
    if (!sessionId) return;
    try {
      await conversationService.removeMember(sessionId, memberId);
      await reload();
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return { members, error, addAgent, removeMember };
}
