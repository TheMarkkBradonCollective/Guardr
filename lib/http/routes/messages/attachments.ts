/**
 * Worker-side attachment handling for the message routes.
 *
 * Ownership is derived from the authenticated request identity, never from the
 * request body: a message may only carry a file the sender uploaded.
 */
import {
  attachmentOnlyBody,
  validateChatAttachment,
  type ChatAttachment,
} from '../../../chatAttachments.ts';

export interface AttachmentIdentity {
  profileKind: string;
  profileId: string;
}

export interface ParsedAttachment {
  attachment: ChatAttachment | null;
  error: string | null;
}

/** Validate an optional attachment payload and normalise the message body. */
export function parseMessageAttachment(
  input: unknown,
  identity: AttachmentIdentity,
): ParsedAttachment {
  if (input == null) return { attachment: null, error: null };
  const result = validateChatAttachment(input, {
    kind: identity.profileKind,
    id: identity.profileId,
  });
  if (!result.ok || !result.value) {
    return { attachment: null, error: result.error ?? 'Attachment is invalid' };
  }
  return { attachment: result.value, error: null };
}

/** Message body when the attachment is the whole message. */
export function resolveMessageBody(body: string | undefined, attachment: ChatAttachment | null): string {
  const trimmed = String(body ?? '').trim();
  if (trimmed) return trimmed;
  return attachment ? attachmentOnlyBody(attachment) : '';
}

export function attachmentColumns(attachment: ChatAttachment | null): {
  attachment_key: string | null;
  attachment_name: string | null;
  attachment_type: string | null;
  attachment_bytes: number | null;
} {
  return {
    attachment_key: attachment?.key ?? null,
    attachment_name: attachment?.name ?? null,
    attachment_type: attachment?.type ?? null,
    attachment_bytes: attachment?.bytes ?? null,
  };
}

export function mapAttachment(row: {
  attachment_key?: string | null;
  attachment_name?: string | null;
  attachment_type?: string | null;
  attachment_bytes?: number | null;
}): ChatAttachment | null {
  if (!row.attachment_key || !row.attachment_name) return null;
  return {
    key: row.attachment_key,
    name: row.attachment_name,
    type: row.attachment_type ?? 'application/octet-stream',
    bytes: Number(row.attachment_bytes ?? 0),
  };
}
