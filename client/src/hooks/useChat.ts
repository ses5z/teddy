import { useCallback, useEffect, useState } from 'react';
import { useProfile } from '../context/ProfileContext';
import { usePrivacy } from '../context/PrivacyContext';
import { useSettings } from '../context/SettingsContext';
import { ApiError, api } from '../services/api';
import { remove } from '../services/storage';
import type { ChatMessage } from '../types';

const MIN_TYPING_MS = 600;
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Chats used to live in this browser key, without consent or expiry. The server store replaces it.
remove('chat');

export function useChatState() {
  const { settings, t } = useSettings();
  const { profile } = useProfile();
  const { state, reload } = usePrivacy();
  // Messages live in memory. Only the server keeps history, and only when the student allowed it.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const historyOn = Boolean(state?.consent && state.settings.chatHistory);

  useEffect(() => {
    if (!historyOn) return;
    let active = true;
    api
      .chatHistory()
      .then((history) => {
        if (!active || history.length === 0) return;
        setMessages((prev) => (prev.length > 0 ? prev : history.map(({ at: _at, ...message }) => message)));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [historyOn]);

  const send = useCallback(
    async (question: string, courseId?: number) => {
      const userMessage: ChatMessage = { id: newId(), role: 'user', text: question };
      setMessages((prev) => [...prev, userMessage]);
      setTyping(true);
      // A short pause keeps the typing indicator from flashing.
      const pause = new Promise((resolve) => setTimeout(resolve, MIN_TYPING_MS));
      let reply: ChatMessage;
      try {
        const [res] = await Promise.all([
          api.chat({ question, language: settings.language, courseId, userName: profile?.name }),
          pause,
        ]);
        reply = {
          id: newId(),
          role: 'assistant',
          text: res.answer,
          source: res.source,
          confident: res.confident,
          dataSource: res.dataSource,
          notSaved: res.saved === false,
          sensitive: res.sensitive,
          model: res.model,
          kind: res.kind,
        };
      } catch (error) {
        // Consent is missing or out of date: reading the state again shows the consent step.
        if (error instanceof ApiError && error.status === 403) void reload();
        await pause;
        reply = { id: newId(), role: 'assistant', text: t('chat.error'), failed: true, model: null };
      }
      setMessages((prev) => [...prev, reply]);
      setTyping(false);
    },
    [settings.language, profile?.name, t, reload],
  );

  // Anonymous: only the rating is sent, and only with "help improve TEDDY" on (checked on the server too).
  const setFeedback = useCallback(
    (id: string, feedback: 'up' | 'down') => {
      const current = messages.find((m) => m.id === id);
      const next = current?.feedback === feedback ? undefined : feedback;
      if (next && state?.settings.improve) void api.feedback(next).catch(() => {});
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, feedback: next } : m)));
    },
    [messages, state?.settings.improve],
  );

  const report = useCallback(
    async (id: string, reason: string) => {
      const message = messages.find((m) => m.id === id);
      if (!message) return;
      await api.report(message.text, reason);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, reported: true } : m)));
    },
    [messages],
  );

  const reset = useCallback(() => {
    setMessages([]);
    if (historyOn) void api.clearChatHistory().catch(() => {});
  }, [historyOn]);

  return { messages, typing, send, setFeedback, report, reset };
}
