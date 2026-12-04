import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  filterConversationRows,
  filterMessages,
  hasSearchQuery,
  matchesSearchQuery,
  normalizeSearchQuery,
  searchResultSummary,
} from './conversationSearch';

const rows = [
  { id: 'a', title: 'Night patrol — Warehouse 9', subtitle: 'Ana Guard · Sacramento', preview: 'On site' },
  { id: 'b', title: 'Staff chat', subtitle: 'Internal team channel', preview: 'Schedule posted' },
  { id: 'c', title: 'Support: billing', subtitle: 'Guardr support', preview: 'Invoice refunded' },
];

test('normalizeSearchQuery trims and collapses whitespace', () => {
  assert.equal(normalizeSearchQuery('  Night   Patrol '), 'night patrol');
  assert.equal(normalizeSearchQuery(null), '');
});

test('every term must match for a conversation to be included', () => {
  assert.equal(matchesSearchQuery('Night patrol warehouse', 'night'), true);
  assert.equal(matchesSearchQuery('Night patrol warehouse', 'night sacramento'), false);
  assert.equal(matchesSearchQuery('Night patrol warehouse', ''), true);
});

test('filterConversationRows searches title, subtitle and preview', () => {
  assert.deepEqual(filterConversationRows(rows, 'warehouse').map((r) => r.id), ['a']);
  assert.deepEqual(filterConversationRows(rows, 'sacramento').map((r) => r.id), ['a']);
  assert.deepEqual(filterConversationRows(rows, 'invoice').map((r) => r.id), ['c']);
  assert.deepEqual(filterConversationRows(rows, '').map((r) => r.id), ['a', 'b', 'c']);
});

test('filterConversationRows is case-insensitive', () => {
  assert.deepEqual(filterConversationRows(rows, 'STAFF').map((r) => r.id), ['b']);
});

test('filterMessages matches body, sender and attachment name', () => {
  const messages = [
    { body: 'Heading to the site now', senderName: 'Ana' },
    { body: 'Report attached', senderName: 'Marcus', attachmentName: 'patrol-log.pdf' },
  ];
  assert.equal(filterMessages(messages, 'ana').length, 1);
  assert.equal(filterMessages(messages, 'patrol-log').length, 1);
  assert.equal(filterMessages(messages, 'nothing').length, 0);
  assert.equal(filterMessages(messages, '').length, 2);
});

test('hasSearchQuery and summary copy', () => {
  assert.equal(hasSearchQuery('  '), false);
  assert.equal(hasSearchQuery('x'), true);
  assert.equal(searchResultSummary(3, 3), '3 conversations');
  assert.equal(searchResultSummary(1, 3), '1 of 3 conversations');
});
