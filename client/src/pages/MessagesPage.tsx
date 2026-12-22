import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Check, CheckCheck, MessageCircle, Send } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import type { ConversationItem, MessageItem } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Avatar, EmptyState, LoadingSpinner } from '../components/ui';

export function MessagesPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const { toast } = useToast();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [draft, setDraft] = useState('');
  const [typingUser, setTypingUser] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeConvo = conversations.find((c) => c.id === conversationId) || null;

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.get<{ conversations: ConversationItem[] }>('/conversations');
      setConversations(data.conversations || []);
    } catch {
      /* ignore */
    } finally {
      setLoadingConvos(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages + join socket room for the selected conversation
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    setLoadingMsgs(true);
    setTypingUser(false);
    api
      .get<{ messages: MessageItem[] }>(`/conversations/${conversationId}/messages?limit=40`)
      .then(({ data }) => {
        setMessages(data.messages || []);
        // Clear unread count locally
        setConversations((prev) =>
          prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
        );
        socket?.emit('message:read', { conversationId });
      })
      .catch((err) => {
        toast({ title: 'Could not open chat', description: extractErrorMessage(err), variant: 'error' });
      })
      .finally(() => setLoadingMsgs(false));

    socket?.emit('conversation:join', conversationId);
    return () => {
      socket?.emit('conversation:leave', conversationId);
    };
  }, [conversationId, socket, toast]);

  // Subscribe to real-time socket events
  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (msg: MessageItem) => {
      if (msg.conversationId === conversationId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        if (msg.senderId !== user?.id) {
          socket.emit('message:read', { conversationId });
        }
      }
      setConversations((prev) => {
        const exists = prev.some((c) => c.id === msg.conversationId);
        if (!exists) {
          loadConversations();
          return prev;
        }
        return prev
          .map((c) =>
            c.id === msg.conversationId
              ? {
                  ...c,
                  lastMessagePreview: msg.content.slice(0, 80),
                  lastMessageAt: msg.createdAt,
                  unreadCount:
                    msg.conversationId === conversationId || msg.senderId === user?.id
                      ? c.unreadCount
                      : c.unreadCount + 1,
                }
              : c
          )
          .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
      });
    };

    const onTyping = (payload: { conversationId: string; userId: string; isTyping: boolean }) => {
      if (payload.conversationId === conversationId && payload.userId !== user?.id) {
        setTypingUser(payload.isTyping);
      }
    };

    const onRead = (payload: { conversationId: string; readAt: string }) => {
      if (payload.conversationId === conversationId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.senderId === user?.id && !m.readAt ? { ...m, readAt: payload.readAt } : m
          )
        );
      }
    };

    const onConvoUpdated = () => {
      loadConversations();
    };

    socket.on('message:new', onNewMessage);
    socket.on('typing:update', onTyping);
    socket.on('message:read', onRead);
    socket.on('conversation:updated', onConvoUpdated);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('typing:update', onTyping);
      socket.off('message:read', onRead);
      socket.off('conversation:updated', onConvoUpdated);
    };
  }, [socket, conversationId, user?.id, loadConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleTyping = (value: string) => {
    setDraft(value);
    if (!socket || !conversationId) return;
    socket.emit('typing:start', { conversationId });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId });
    }, 1500);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !conversationId || sending) return;
    setSending(true);
    setDraft('');
    socket?.emit('typing:stop', { conversationId });

    if (socket?.connected) {
      socket.emit(
        'message:send',
        { conversationId, content, clientTempId: String(Date.now()) },
        (ack: { ok: boolean; error?: string; message?: MessageItem }) => {
          setSending(false);
          if (!ack?.ok) {
            setDraft(content);
            toast({ title: 'Message failed', description: ack?.error, variant: 'error' });
          } else if (ack.message) {
            setMessages((prev) =>
              prev.some((m) => m.id === ack.message!.id) ? prev : [...prev, ack.message!]
            );
          }
        }
      );
    } else {
      // Graceful REST fallback if WebSocket is momentarily reconnecting
      try {
        const { data } = await api.post(`/conversations/${conversationId}/messages`, { content });
        setMessages((prev) => [...prev, data.message]);
      } catch (err) {
        setDraft(content);
        toast({ title: 'Send failed', description: extractErrorMessage(err), variant: 'error' });
      } finally {
        setSending(false);
      }
    }
  };

  return (
    <AppLayout fullWidth>
      <div className="card overflow-hidden grid md:grid-cols-[320px_1fr] h-[calc(100vh-8.5rem)] min-h-[500px]">
        {/* Left: Conversation List */}
        <div
          className={`border-r border-slate-200 dark:border-white/[0.07] flex flex-col ${
            conversationId ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-slate-200 dark:border-white/[0.07]">
            <h1 className="font-bold text-base">Messages</h1>
            <p className="text-[11px] text-slate-400">Private, pseudonymous 1-to-1 chats</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loadingConvos ? (
              <LoadingSpinner />
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <MessageCircle className="w-8 h-8 mx-auto text-slate-400" />
                <p className="text-xs text-slate-500">No conversations yet.</p>
                <Link to="/friends" className="btn-primary text-xs py-1.5 px-3">
                  Message a Friend
                </Link>
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = c.id === conversationId;
                const isOnline =
                  c.participant.showOnlineStatus && onlineUsers.has(c.participant.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => navigate(`/messages/${c.id}`)}
                    className={`w-full p-3.5 flex items-center gap-3 text-left border-b border-slate-100 dark:border-white/[0.04] transition-colors ${
                      isSelected
                        ? 'bg-brand-600/12 border-l-2 border-l-brand-500'
                        : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <Avatar
                      name={c.participant.displayName}
                      src={c.participant.avatar}
                      size="md"
                      isOnline={isOnline}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm truncate">@{c.participant.username}</p>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {formatDistanceToNow(new Date(c.lastMessageAt), { addSuffix: false })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {c.lastMessagePreview || 'Start chatting...'}
                        </p>
                        {c.unreadCount > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Chat Window */}
        <div className={`flex flex-col min-h-0 ${!conversationId ? 'hidden md:flex' : 'flex'}`}>
          {!conversationId || !activeConvo ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <EmptyState
                icon={MessageCircle}
                title="Select a conversation"
                description="Choose a friend from the left panel to start messaging in real time."
              />
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="h-16 px-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => navigate('/messages')}
                    className="md:hidden p-1.5 rounded-lg hover:bg-white/10"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <Avatar
                    name={activeConvo.participant.displayName}
                    src={activeConvo.participant.avatar}
                    size="sm"
                    isOnline={
                      activeConvo.participant.showOnlineStatus &&
                      onlineUsers.has(activeConvo.participant.id)
                    }
                  />
                  <div className="min-w-0">
                    <Link
                      to={`/profile/${activeConvo.participant.username}`}
                      className="font-semibold text-sm hover:text-brand-500 block truncate"
                    >
                      {activeConvo.participant.displayName}
                    </Link>
                    <p className="text-[11px] text-slate-400">
                      {typingUser
                        ? 'Typing...'
                        : activeConvo.participant.showOnlineStatus &&
                            onlineUsers.has(activeConvo.participant.id)
                          ? 'Online'
                          : `@${activeConvo.participant.username}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {loadingMsgs ? (
                  <LoadingSpinner />
                ) : messages.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-10">
                    Say hi to @{activeConvo.participant.username}! Messages are private within NITH Commons (not E2EE).
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[78%] sm:max-w-[68%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                            isMine
                              ? 'bg-brand-600 text-white rounded-br-sm'
                              : 'bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-slate-100 rounded-bl-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words leading-relaxed">{m.content}</p>
                          <div
                            className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                              isMine ? 'text-white/70' : 'text-slate-400'
                            }`}
                          >
                            <span>
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMine &&
                              (m.readAt ? (
                                <CheckCheck className="w-3.5 h-3.5 text-cyan-300" />
                              ) : m.deliveredAt ? (
                                <CheckCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                {typingUser && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 dark:bg-white/[0.08] rounded-2xl px-4 py-2 text-xs text-slate-400 italic">
                      typing...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={handleSend}
                className="p-3 border-t border-slate-200 dark:border-white/[0.07] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder="Write a message..."
                  maxLength={2000}
                  className="input-field rounded-full py-2.5"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="btn-primary rounded-full p-2.5 shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
