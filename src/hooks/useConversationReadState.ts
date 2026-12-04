import { useCallback, useEffect, useState } from 'react';
import {
  loadReadState,
  markConversationRead,
  saveReadState,
  type CountableMessage,
  type ReadState,
} from '../lib/unreadCounts';

/**
 * Per-device read state for the signed-in account.
 *
 * Opening a conversation marks it read up to its newest message; the state is
 * stored per user id so switching accounts on a shared device cannot leak an
 * "already read" badge.
 */
export function useConversationReadState(userId: string | null | undefined) {
  const [readState, setReadState] = useState<ReadState>(() =>
    userId ? loadReadState(userId) : {},
  );

  useEffect(() => {
    setReadState(userId ? loadReadState(userId) : {});
  }, [userId]);

  const markRead = useCallback(
    (conversationId: string, messages?: readonly CountableMessage[]) => {
      if (!userId || !conversationId) return;
      setReadState((previous) => {
        const next = markConversationRead(previous, conversationId, messages);
        if (next !== previous) saveReadState(userId, next);
        return next;
      });
    },
    [userId],
  );

  return { readState, markRead };
}
