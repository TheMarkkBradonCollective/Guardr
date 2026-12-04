import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  attachmentColumns,
  mapAttachment,
  parseMessageAttachment,
  resolveMessageBody,
} from './attachments.ts';

const identity = { profileKind: 'guard', profileId: 'guard-1' };

test('no attachment is valid and keeps the body untouched', () => {
  const parsed = parseMessageAttachment(undefined, identity);
  assert.equal(parsed.error, null);
  assert.equal(parsed.attachment, null);
  assert.equal(resolveMessageBody('  on site  ', null), 'on site');
});

test('an attachment uploaded by the sender is accepted', () => {
  const parsed = parseMessageAttachment(
    { key: 'guard/guard-1/1700-photo.jpg', name: 'photo.jpg', type: 'image/jpeg', bytes: 900 },
    identity,
  );
  assert.equal(parsed.error, null);
  assert.equal(parsed.attachment?.key, 'guard/guard-1/1700-photo.jpg');
});

test('a message cannot reference another account’s file', () => {
  const parsed = parseMessageAttachment(
    { key: 'client/client-9/x.pdf', name: 'x.pdf', type: 'application/pdf', bytes: 10 },
    identity,
  );
  assert.equal(parsed.attachment, null);
  assert.match(parsed.error ?? '', /does not belong/i);
});

test('an attachment-only message gets a readable body', () => {
  const parsed = parseMessageAttachment(
    { key: 'guard/guard-1/a.png', name: 'a.png', type: 'image/png', bytes: 10 },
    identity,
  );
  assert.equal(resolveMessageBody('', parsed.attachment), 'Shared a photo');
});

test('attachment columns round-trip through the database shape', () => {
  const columns = attachmentColumns({
    key: 'guard/guard-1/a.png',
    name: 'a.png',
    type: 'image/png',
    bytes: 10,
  });
  assert.deepEqual(columns, {
    attachment_key: 'guard/guard-1/a.png',
    attachment_name: 'a.png',
    attachment_type: 'image/png',
    attachment_bytes: 10,
  });
  assert.deepEqual(mapAttachment(columns), {
    key: 'guard/guard-1/a.png',
    name: 'a.png',
    type: 'image/png',
    bytes: 10,
  });
});

test('rows without attachment columns map to null', () => {
  assert.equal(mapAttachment({ attachment_key: null, attachment_name: null }), null);
  assert.deepEqual(attachmentColumns(null), {
    attachment_key: null,
    attachment_name: null,
    attachment_type: null,
    attachment_bytes: null,
  });
});
