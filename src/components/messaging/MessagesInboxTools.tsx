import React from 'react';
import { Search, X } from 'lucide-react';
import { hasSearchQuery } from '../../lib/conversationSearch';
import { unreadBadgeLabel } from '../../lib/unreadCounts';

/** Search field above a Messenger inbox tab. */
export function MessagesSearchField({
  value,
  onChange,
  placeholder = 'Search conversations',
  resultCount,
  totalCount,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  resultCount?: number;
  totalCount?: number;
}) {
  const active = hasSearchQuery(value);
  return (
    <div className="messages-search">
      <div className="messages-search-field">
        <Search className="messages-search-icon" size={16} strokeWidth={2} aria-hidden />
        <input
          type="search"
          className="messages-search-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
        />
        {active ? (
          <button
            type="button"
            className="messages-search-clear"
            onClick={() => onChange('')}
            aria-label="Clear search"
          >
            <X size={14} strokeWidth={2.5} aria-hidden />
          </button>
        ) : null}
      </div>
      {active && typeof resultCount === 'number' && typeof totalCount === 'number' ? (
        <p className="messages-search-count" role="status">
          {resultCount === totalCount
            ? `${totalCount} ${totalCount === 1 ? 'match' : 'matches'}`
            : `${resultCount} of ${totalCount} matches`}
        </p>
      ) : null}
    </div>
  );
}

/** Numeric unread pill shown on an inbox row. */
export function MessagesUnreadBadge({ count }: { count: number }) {
  const label = unreadBadgeLabel(count);
  if (!label) return null;
  return (
    <span className="messages-unread-badge" aria-label={`${count} unread`}>
      {label}
    </span>
  );
}
