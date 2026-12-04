import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  conversationLastActivity,
  loadReadState,
  markConversationRead,
  readStateKey,
  saveReadState,
  totalUnread,
  unreadBadgeLabel,
  unreadCount,
} from './unreadCounts';

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
}

const viewer = 'client-1';
const messages = [
  { id: 'm1', senderId: 'guard-1', createdAt: '2026-12-01T10:00:00.000Z' },
  { id: 'm2', senderId: viewer, createdAt: '2026-12-01T10:05:00.000Z' },
  { id: 'm3', senderId: 'guard-1', createdAt: '2026-12-01T10:10:00.000Z' },
];

test('own messages never count as unread', () => {
  assert.equal(unreadCount(messages, undefined, viewer), 2);
});

test('messages at or before the read mark are not unread', () => {
  assert.equal(unreadCount(messages, '2026-12-01T10:05:00.000Z', viewer), 1);
  assert.equal(unreadCount(messages, '2026-12-01T10:10:00.000Z', viewer), 0);
});

test('invalid timestamps are ignored instead of counted', () => {
  const withBadRow = [...messages, { id: 'm4', senderId: 'guard-1', createdAt: 'not-a-date' }];
  assert.equal(unreadCount(withBadRow, undefined, viewer), 2);
});

test('markConversationRead advances to the newest message and never rewinds', () => {
  const first = markConversationRead({}, 'job-1', messages);
  assert.equal(first['job-1'], '2026-12-01T10:10:00.000Z');
  const later = markConversationRead({ 'job-1': '2026-12-01T11:00:00.000Z' }, 'job-1', messages);
  assert.equal(later['job-1'], '2026-12-01T11:00:00.000Z');
  assert.equal(unreadCount(messages, later['job-1'], viewer), 0);
});

test('read state is stored per account', () => {
  const storage = new MemoryStorage();
  saveReadState('client-1', { 'job-1': '2026-12-01T10:10:00.000Z' }, storage);
  assert.deepEqual(loadReadState('client-1', storage), { 'job-1': '2026-12-01T10:10:00.000Z' });
  assert.deepEqual(loadReadState('guard-9', storage), {});
  assert.equal(readStateKey('client-1'), 'guardr_chat_read_state:client-1');
});

test('corrupt read state degrades to empty rather than throwing', () => {
  const storage = new MemoryStorage();
  storage.setItem(readStateKey('client-1'), '{not json');
  assert.deepEqual(loadReadState('client-1', storage), {});
});

test('totals and badge labels', () => {
  assert.equal(totalUnread({ a: 2, b: 0, c: 3 }), 5);
  assert.equal(totalUnread({}), 0);
  assert.equal(unreadBadgeLabel(0), null);
  assert.equal(unreadBadgeLabel(5), '5');
  assert.equal(unreadBadgeLabel(120), '99+');
});

test('conversationLastActivity returns the newest message time', () => {
  assert.equal(conversationLastActivity(messages), '2026-12-01T10:10:00.000Z');
  assert.equal(conversationLastActivity([]), null);
});
