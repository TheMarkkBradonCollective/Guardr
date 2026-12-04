/**
 * Chat attachment rules — one source of truth for Messenger image sharing and
 * file attachments.
 *
 * The browser validates before uploading so the user gets an instant message;
 * the Worker validates again because client-side checks are never a security
 * boundary. A message may only reference a file the sender uploaded themselves
 * (its R2 key starts with the sender's profile namespace).
 */

export const MAX_CHAT_ATTACHMENT_BYTES = 15 * 1024 * 1024;

/** Types the browser may render inline in a chat bubble. */
export const CHAT_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'] as const;

export const CHAT_FILE_ACCEPT = [
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'application/pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.txt',
  '.csv',
].join(',');

/** Anything that is not an image is offered as a download, never rendered. */
const DOWNLOADABLE_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
]);

export interface ChatAttachment {
  /** R2 object key under the sender's profile namespace. */
  key: string;
  /** Original file name, sanitized for display and download. */
  name: string;
  /** Normalised MIME type. */
  type: string;
  /** Size in bytes. */
  bytes: number;
}

export function sanitizeAttachmentName(name: string, fallback = 'attachment'): string {
  const trimmed = String(name ?? '').trim();
  const cleaned = trimmed.replace(/[^a-zA-Z0-9._ -]/g, '_').replace(/\s+/g, ' ').slice(0, 120);
  return cleaned || fallback;
}

/** Normalise a browser-reported MIME type to what we are willing to store. */
export function normalizeAttachmentType(type: string | null | undefined): string {
  const raw = String(type ?? '').split(';')[0].trim().toLowerCase();
  if (!raw) return 'application/octet-stream';
  if ((CHAT_IMAGE_TYPES as readonly string[]).includes(raw)) return raw;
  if (DOWNLOADABLE_TYPES.has(raw)) return raw;
  return 'application/octet-stream';
}

export function isChatImageAttachment(
  attachment: Pick<ChatAttachment, 'type'> | null | undefined,
): boolean {
  if (!attachment) return false;
  return (CHAT_IMAGE_TYPES as readonly string[]).includes(attachment.type);
}

export function formatAttachmentBytes(bytes: number): string {
  const value = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

/** Short label for a message list preview ("Photo", "site-logs.pdf"). */
export function chatAttachmentPreviewLabel(attachment: ChatAttachment): string {
  if (isChatImageAttachment(attachment)) return 'Photo';
  return attachment.name;
}

export function attachmentHref(attachment: Pick<ChatAttachment, 'key'>): string {
  return `/api/files/${encodeURIComponent(attachment.key)}`;
}

/** True when this R2 key was uploaded by the given profile (kind/id). */
export function attachmentMatchesOwner(
  key: string,
  profileKind: string,
  profileId: string,
): boolean {
  if (!key || !profileKind || !profileId) return false;
  const [kind, ownerId] = key.split('/');
  return kind === profileKind && ownerId === profileId;
}

export interface AttachmentValidation {
  ok: boolean;
  value: ChatAttachment | null;
  error: string | null;
}

function rejected(error: string): AttachmentValidation {
  return { ok: false, value: null, error };
}

/**
 * Validate an attachment a client asks to attach to a message.
 *
 * `expectedOwner` is the authenticated sender: the key must live under that
 * profile's namespace, so a user cannot point a message at someone else's file
 * (or at an arbitrary object in the bucket).
 */
export function validateChatAttachment(
  input: unknown,
  expectedOwner?: { kind: string; id: string },
): AttachmentValidation {
  if (!input || typeof input !== 'object') {
    return rejected('Attachment payload is required');
  }
  const raw = input as Partial<Record<keyof ChatAttachment, unknown>>;
  const key = typeof raw.key === 'string' ? raw.key.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const bytes = typeof raw.bytes === 'number' ? raw.bytes : Number(raw.bytes);

  if (!key) return rejected('Attachment key is required');
  if (key.includes('..') || key.startsWith('/')) {
    return rejected('Attachment key is invalid');
  }
  if (expectedOwner && !attachmentMatchesOwner(key, expectedOwner.kind, expectedOwner.id)) {
    return rejected('Attachment does not belong to the sender');
  }
  if (!name) return rejected('Attachment name is required');
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return rejected('Attachment size is invalid');
  }
  if (bytes > MAX_CHAT_ATTACHMENT_BYTES) {
    return rejected('Attachment is larger than 15 MB');
  }

  return {
    ok: true,
    value: {
      key,
      name: sanitizeAttachmentName(name),
      // Opaque bytes are allowed as a download, but are never rendered inline.
      type: normalizeAttachmentType(typeof raw.type === 'string' ? raw.type : ''),
      bytes,
    },
    error: null,
  };
}

/** Body text shown for a message that is only an attachment. */
export function attachmentOnlyBody(attachment: ChatAttachment): string {
  return isChatImageAttachment(attachment)
    ? 'Shared a photo'
    : `Shared a file: ${attachment.name}`;
}

/** Extra terms so attachment-only messages are still findable by search. */
export function attachmentSummaryForSearch(attachment: ChatAttachment | null | undefined): string {
  if (!attachment) return '';
  return isChatImageAttachment(attachment) ? 'photo image' : `file ${attachment.name}`;
}
