import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CHAT_FILE_ACCEPT,
  MAX_CHAT_ATTACHMENT_BYTES,
  attachmentHref,
  attachmentMatchesOwner,
  attachmentOnlyBody,
  chatAttachmentPreviewLabel,
  formatAttachmentBytes,
  isChatImageAttachment,
  normalizeAttachmentType,
  sanitizeAttachmentName,
  validateChatAttachment,
} from './messageAttachments';

const owner = { kind: 'guard', id: 'guard-1' };

test('a sender may attach a file they uploaded', () => {
  const result = validateChatAttachment(
    { key: 'guard/guard-1/1700-photo.png', name: 'photo.png', type: 'image/png', bytes: 2048 },
    owner,
  );
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    key: 'guard/guard-1/1700-photo.png',
    name: 'photo.png',
    type: 'image/png',
    bytes: 2048,
  });
});

test('another profile’s file is rejected', () => {
  const result = validateChatAttachment(
    { key: 'client/client-9/secret.pdf', name: 'secret.pdf', type: 'application/pdf', bytes: 10 },
    owner,
  );
  assert.equal(result.ok, false);
  assert.match(result.error ?? '', /does not belong/i);
});

test('path traversal and absolute keys are rejected', () => {
  assert.equal(validateChatAttachment({ key: '../x', name: 'a', bytes: 1 }, owner).ok, false);
  assert.equal(validateChatAttachment({ key: '/etc/passwd', name: 'a', bytes: 1 }, owner).ok, false);
});

test('oversized, empty and unnamed attachments are rejected', () => {
  const base = { key: 'guard/guard-1/a.png', name: 'a.png', type: 'image/png' };
  assert.equal(validateChatAttachment({ ...base, bytes: MAX_CHAT_ATTACHMENT_BYTES + 1 }, owner).ok, false);
  assert.equal(validateChatAttachment({ ...base, bytes: 0 }, owner).ok, false);
  assert.equal(validateChatAttachment({ ...base, name: '   ', bytes: 10 }, owner).ok, false);
  assert.equal(validateChatAttachment(null, owner).ok, false);
});

test('unknown MIME types are stored as opaque downloads', () => {
  const result = validateChatAttachment(
    { key: 'guard/guard-1/a.exe', name: 'a.exe', type: 'application/x-msdownload', bytes: 10 },
    owner,
  );
  assert.equal(result.ok, true);
  assert.equal(result.value?.type, 'application/octet-stream');
  assert.equal(result.value ? isChatImageAttachment(result.value) : true, false);
});

test('image detection, preview labels and hrefs', () => {
  assert.equal(isChatImageAttachment({ type: 'image/jpeg' }), true);
  assert.equal(isChatImageAttachment({ type: 'application/pdf' }), false);
  assert.equal(chatAttachmentPreviewLabel({ key: 'k', name: 'a.png', type: 'image/png', bytes: 1 }), 'Photo');
  assert.equal(chatAttachmentPreviewLabel({ key: 'k', name: 'log.pdf', type: 'application/pdf', bytes: 1 }), 'log.pdf');
  assert.equal(attachmentHref({ key: 'guard/g1/a b.png' }), '/api/files/guard%2Fg1%2Fa%20b.png');
});

test('byte formatting and name sanitising', () => {
  assert.equal(formatAttachmentBytes(512), '512 B');
  assert.equal(formatAttachmentBytes(2048), '2 KB');
  assert.equal(formatAttachmentBytes(3 * 1024 * 1024), '3.0 MB');
  assert.equal(sanitizeAttachmentName('site <photo>?.png'), 'site _photo__.png');
  assert.equal(sanitizeAttachmentName('   '), 'attachment');
});

test('owner check and attachment-only body', () => {
  assert.equal(attachmentMatchesOwner('guard/guard-1/x.png', 'guard', 'guard-1'), true);
  assert.equal(attachmentMatchesOwner('guard/guard-2/x.png', 'guard', 'guard-1'), false);
  assert.equal(attachmentOnlyBody({ key: 'k', name: 'a.png', type: 'image/png', bytes: 1 }), 'Shared a photo');
  assert.equal(
    attachmentOnlyBody({ key: 'k', name: 'log.pdf', type: 'application/pdf', bytes: 1 }),
    'Shared a file: log.pdf',
  );
});

test('accept string covers images and documents', () => {
  assert.match(CHAT_FILE_ACCEPT, /image\/png/);
  assert.match(CHAT_FILE_ACCEPT, /\.pdf|application\/pdf/);
  assert.equal(normalizeAttachmentType('IMAGE/PNG; charset=binary'), 'image/png');
});
