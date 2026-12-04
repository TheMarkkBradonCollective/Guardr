import { apiUrl } from './siteConfig';
import { parseApiResponse } from './pushApi';
import {
  MAX_CHAT_ATTACHMENT_BYTES,
  normalizeAttachmentType,
  sanitizeAttachmentName,
  type ChatAttachment,
} from './messageAttachments';

/**
 * Upload one chat attachment to the private file store and return the reference
 * to attach to a message. The server re-checks ownership, size and type.
 */
export async function uploadChatAttachment(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_CHAT_ATTACHMENT_BYTES) {
    throw new Error('Choose a file smaller than 15 MB.');
  }

  const form = new FormData();
  form.append('file', file);

  // /api/files/upload authorizes from the verified bearer identity, so the
  // upload must carry the same session token as the rest of the API.
  let token: string | null = null;
  try {
    token = localStorage.getItem('guardr_api_jwt');
  } catch {
    token = null;
  }

  const res = await fetch(apiUrl('/api/files/upload'), {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const data = await parseApiResponse<{ key?: string; url?: string; error?: string }>(res);
  if (!res.ok || !data.key) {
    throw new Error(data.error ?? `Could not upload ${file.name} (${res.status})`);
  }

  return {
    key: data.key,
    name: sanitizeAttachmentName(file.name),
    type: normalizeAttachmentType(file.type),
    bytes: file.size,
  };
}
