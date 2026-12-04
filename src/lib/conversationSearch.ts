/**
 * Conversation search for Messenger.
 *
 * Two levels, matching how people actually look for a thread:
 *   1. inbox search — title, subtitle, preview, badge (who / what job / last line)
 *   2. in-thread search — message body and sender name
 *
 * Pure functions so they can be tested without a DOM or a database.
 */

export type SearchableConversation = {
  title: string;
  subtitle?: string;
  preview?: string;
  badge?: string;
};

export type SearchableMessage = {
  body: string;
  senderName?: string;
  attachmentName?: string;
};

export function normalizeSearchQuery(query: string | null | undefined): string {
  return String(query ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/** Every whitespace-separated term must appear somewhere in the haystack. */
export function matchesSearchQuery(haystack: string | null | undefined, query: string): boolean {
  const needle = normalizeSearchQuery(query);
  if (!needle) return true;
  const target = String(haystack ?? '').toLowerCase();
  return needle.split(' ').every((term) => target.includes(term));
}

function conversationHaystack(row: SearchableConversation): string {
  return [row.title, row.subtitle, row.preview, row.badge].filter(Boolean).join(' \u0000 ');
}

export function filterConversationRows<T extends SearchableConversation>(
  rows: readonly T[],
  query: string,
): T[] {
  const needle = normalizeSearchQuery(query);
  if (!needle) return [...rows];
  return rows.filter((row) => matchesSearchQuery(conversationHaystack(row), needle));
}

function messageHaystack(message: SearchableMessage): string {
  return [message.body, message.senderName, message.attachmentName].filter(Boolean).join(' \u0000 ');
}

export function messageMatchesSearch(message: SearchableMessage, query: string): boolean {
  return matchesSearchQuery(messageHaystack(message), query);
}

export function filterMessages<T extends SearchableMessage>(
  messages: readonly T[],
  query: string,
): T[] {
  const needle = normalizeSearchQuery(query);
  if (!needle) return [...messages];
  return messages.filter((message) => messageMatchesSearch(message, needle));
}

export function hasSearchQuery(query: string | null | undefined): boolean {
  return normalizeSearchQuery(query).length > 0;
}

/** "3 of 12 conversations" — the count line under the search field. */
export function searchResultSummary(matched: number, total: number, noun = 'conversations'): string {
  if (matched === total) return `${total} ${noun}`;
  return `${matched} of ${total} ${noun}`;
}
