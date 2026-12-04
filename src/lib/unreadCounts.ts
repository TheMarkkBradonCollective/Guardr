/**
 * Unread counts for Messenger.
 *
 * Read state is per account per device: the same person signed in on a phone
 * and a tablet should not have a thread marked read on the tablet because it
 * was opened on the phone. Nothing here talks to the server, so a failed sync
 * still shows a truthful local count instead of inventing one.
 */

export type ReadState = Record<string, string>;

export interface ReadStateStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface CountableMessage {
  id: string;
  createdAt: string;
  senderId: string;
}

export function readStateKey(userId: string): string {
  return `guardr_chat_read_state:${userId}`;
}

function defaultStorage(): ReadStateStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadReadState(
  userId: string,
  storage: ReadStateStorage | null = defaultStorage(),
): ReadState {
  if (!userId || !storage) return {};
  try {
    const raw = storage.getItem(readStateKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const state: ReadState = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string') state[key] = value;
    }
    return state;
  } catch {
    return {};
  }
}

export function saveReadState(
  userId: string,
  state: ReadState,
  storage: ReadStateStorage | null = defaultStorage(),
): void {
  if (!userId || !storage) return;
  try {
    storage.setItem(readStateKey(userId), JSON.stringify(state));
  } catch {
    /* private browsing / quota */
  }
}

/** Messages from other people newer than the last read mark. Own messages never count. */
export function unreadCount(
  messages: readonly CountableMessage[],
  lastReadAt: string | null | undefined,
  viewerId: string,
): number {
  const mark = lastReadAt ? new Date(lastReadAt).getTime() : Number.NEGATIVE_INFINITY;
  let count = 0;
  for (const message of messages) {
    if (message.senderId === viewerId) continue;
    const at = new Date(message.createdAt).getTime();
    if (Number.isNaN(at)) continue;
    if (at > mark) count += 1;
  }
  return count;
}

export function conversationLastActivity(
  messages: readonly CountableMessage[],
): string | null {
  let latest: number | null = null;
  for (const message of messages) {
    const at = new Date(message.createdAt).getTime();
    if (Number.isNaN(at)) continue;
    if (latest === null || at > latest) latest = at;
  }
  return latest === null ? null : new Date(latest).toISOString();
}

/** Mark a conversation read up to now (or up to its newest message). */
export function markConversationRead(
  state: ReadState,
  conversationId: string,
  messages?: readonly CountableMessage[],
): ReadState {
  if (!conversationId) return state;
  const mark = (messages && conversationLastActivity(messages)) ?? new Date().toISOString();
  const existing = state[conversationId];
  if (existing && new Date(existing).getTime() >= new Date(mark).getTime()) {
    return state;
  }
  return { ...state, [conversationId]: mark };
}

export function totalUnread(counts: Record<string, number>): number {
  return Object.values(counts).reduce((sum, value) => (Number.isFinite(value) && value > 0 ? sum + value : sum), 0);
}

/** Badge text: 0 hides the badge, 100+ becomes 99+. */
export function unreadBadgeLabel(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) return null;
  return count > 99 ? '99+' : String(count);
}
