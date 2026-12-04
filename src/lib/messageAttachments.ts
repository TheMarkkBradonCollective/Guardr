/**
 * Client-side entry point for chat attachment rules.
 *
 * The implementation lives in lib/chatAttachments.ts so the Worker can enforce
 * exactly the same limits the browser applies.
 */
export {
  CHAT_FILE_ACCEPT,
  CHAT_IMAGE_TYPES,
  MAX_CHAT_ATTACHMENT_BYTES,
  attachmentHref,
  attachmentMatchesOwner,
  attachmentOnlyBody,
  attachmentSummaryForSearch,
  chatAttachmentPreviewLabel,
  formatAttachmentBytes,
  isChatImageAttachment,
  normalizeAttachmentType,
  sanitizeAttachmentName,
  validateChatAttachment,
} from '../../lib/chatAttachments';

export type { ChatAttachment, AttachmentValidation } from '../../lib/chatAttachments';
