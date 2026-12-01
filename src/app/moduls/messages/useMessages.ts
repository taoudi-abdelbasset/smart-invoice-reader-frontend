import { useCallback, useEffect, useRef, useState } from "react";
import { messageService } from "./messageService";
import type { AgentTask, Message } from "./types";

const BASE_MS = 30_000; // normal polling
const FAST_MS = 3_000; // while agents work or right after sending
const BOOST_MS = 60_000; // how long "fast" lasts after send/upload
const PAGE = 200;

function merge(prev: Message[], incoming: Message[]) {
  const seen = new Set(prev.map((m) => m.id));
  const extra = incoming.filter((m) => !seen.has(m.id));
  return extra.length ? [...prev, ...extra] : prev;
}

export function useMessages(sessionId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTasks, setActiveTasks] = useState<AgentTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const fastUntil = useRef(0);
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    setMessages([]);
    setActiveTasks([]);
    setError("");
    if (!sessionId) {
      setLoading(false);
      kickRef.current = () => {};
      return;
    }

    const id = sessionId;
    let cancelled = false;
    let running = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastId: string | undefined;
    setLoading(true);

    // returns true when an agent task is still active
    async function poll(): Promise<boolean> {
      for (;;) {
        const chunk = await messageService.list(id, lastId);
        if (cancelled) return false;
        const last = chunk.at(-1);
        if (last) {
          lastId = last.id;
          setMessages((prev) => merge(prev, chunk));
        }
        if (chunk.length < PAGE) break;
      }
      const tasks = await messageService.tasks(id);
      if (cancelled) return false;
      const active = tasks.filter(
        (t) => t.status === "queued" || t.status === "running",
      );
      setActiveTasks(active);
      return active.length > 0;
    }

    async function tick() {
      if (running || cancelled) return;
      running = true;
      clearTimeout(timer);
      let busy = false;
      if (!document.hidden) {
        try {
          busy = await poll();
          if (!cancelled) setError("");
        } catch {
          if (!cancelled) setError("Could not refresh messages");
        }
      }
      running = false;
      if (cancelled) return;
      setLoading(false);
      const fast = busy || Date.now() < fastUntil.current;
      timer = setTimeout(tick, fast ? FAST_MS : BASE_MS);
    }

    const onVisible = () => {
      if (!document.hidden) {
        clearTimeout(timer);
        tick();
      }
    };

    document.addEventListener("visibilitychange", onVisible);
    kickRef.current = () => {
      clearTimeout(timer);
      tick();
    };
    tick();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      kickRef.current = () => {};
    };
  }, [sessionId]);

  // poll now and keep polling fast for a while
  const refresh = useCallback(() => {
    fastUntil.current = Date.now() + BOOST_MS;
    kickRef.current();
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!sessionId) return;
      setSending(true);
      setError("");
      try {
        await messageService.send(sessionId, content);
        refresh();
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setSending(false);
      }
    },
    [sessionId, refresh],
  );

  const stopAgents = useCallback(async () => {
    if (!sessionId) return;
    try {
      await messageService.stop(sessionId);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }, [sessionId, refresh]);

  return {
    messages,
    activeTasks,
    loading,
    sending,
    error,
    sendMessage,
    stopAgents,
    refresh,
  };
}
