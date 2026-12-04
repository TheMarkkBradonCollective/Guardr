import React, { useEffect, useRef, useState } from 'react';
import {
  CornerDownLeft,
  SmilePlus,
  MessageCircle,
  Lock,
  Trash2,
  Paperclip,
  X,
  FileText,
  Loader2,
} from 'lucide-react';
import { uploadChatAttachment } from '../../lib/chatAttachmentsApi';
import {
  CHAT_FILE_ACCEPT,
  attachmentHref,
  formatAttachmentBytes,
  isChatImageAttachment,
  type ChatAttachment,
} from '../../lib/messageAttachments';
import { PlatformRole } from '../../types';
import { CUSTOMER_LABEL } from '../../lib/audienceLabels';
import { isStaffSender } from '../../lib/jobChat';
import { staffChatSenderLabel } from '../../lib/staffMessenger';
import {
  avatarInitialForSender,
  chatSenderLabelForViewer,
  communityChatSenderLabel,
  displaySenderNameForViewer,
  maskReplySenderName,
  staffRoleLabel,
} from '../../lib/chatDisplay';
import { isGuardrFieldTestSender } from '../../lib/support';
import { isStaffRole, ROLE_LABELS } from '../../lib/permissions';
import { AppChatBubble, AppChatComposer } from '../ui/app/AppPrimitives';
import type { AppChatBubbleTone, AppChatSender, ChatReplyContext } from '../ui/app/AppPrimitives';

// ── Types ─────────────────────────────────────────────────────────

/** Re-export for consumers */
export type ReplyContext = ChatReplyContext;
/** emoji → array of userIds who reacted */
type Reactions = Map<string, Record<string, string[]>>;

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏', '👏', '🔥'];

// ── Message grouping helpers ──────────────────────────────────────

const GROUP_BREAK_MS = 5 * 60 * 1000;

function isFirstInGroup(messages: ChatBubbleMessage[], index: number): boolean {
  if (index === 0) return true;
  const prev = messages[index - 1];
  const curr = messages[index];
  if (prev.senderId !== curr.senderId) return true;
  const gap = new Date(curr.createdAt).getTime() - new Date(prev.createdAt).getTime();
  return gap > GROUP_BREAK_MS;
}

function isLastInGroup(messages: ChatBubbleMessage[], index: number): boolean {
  if (index === messages.length - 1) return true;
  const curr = messages[index];
  const next = messages[index + 1];
  if (curr.senderId !== next.senderId) return true;
  const gap = new Date(next.createdAt).getTime() - new Date(curr.createdAt).getTime();
  return gap > GROUP_BREAK_MS;
}

function isSameDayAsPrev(messages: ChatBubbleMessage[], index: number): boolean {
  if (index === 0) return false;
  const prev = new Date(messages[index - 1].createdAt);
  const curr = new Date(messages[index].createdAt);
  return prev.toDateString() === curr.toDateString();
}

function dateSeparatorLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return 'Today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// ── Reply body encoding/parsing ───────────────────────────────────
// Format stored in the message body (persists to backend automatically):
//   > [SenderName]: quoted text (up to 80 chars)\n\nActual message

const REPLY_RE = /^> \[(.+?)\]: ([^\n]{1,120})\n\n([\s\S]*)$/;

function parseBody(body: string): { text: string; replyTo?: ReplyContext } {
  const m = body.match(REPLY_RE);
  if (m) {
    return { replyTo: { senderName: m[1], body: m[2] }, text: m[3] };
  }
  return { text: body };
}

function encodeReply(replyTo: ReplyContext, message: string): string {
  const quotedBody = replyTo.body.replace(/\n/g, ' ').substring(0, 80);
  return `> [${replyTo.senderName}]: ${quotedBody}\n\n${message}`;
}

// ── Component interfaces ──────────────────────────────────────────

export interface ChatBubbleMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: PlatformRole;
  body: string;
  createdAt: string;
  attachment?: ChatAttachment | null;
}

interface ChatThreadPanelProps {
  messages: ChatBubbleMessage[];
  currentUserId: string;
  /** Attachments ride alongside the body; the caller persists both. */
  onSend?: (body: string, attachment?: ChatAttachment) => void | Promise<void>;
  /** Turn off the paperclip (support tickets have no attachment column yet). */
  allowAttachments?: boolean;
  placeholder?: string;
  readOnly?: boolean;
  readOnlyMessage?: string;
  headerNote?: string;
  /** Names of people currently typing (for typing indicator) */
  typingNames?: string[];
  /** Staff team channel — show sent/received instead of job-chat staff styling */
  teamChat?: boolean;
  /** Staff chat labels: Guardr · Role · Name (staff messenger only) */
  staffChatLabels?: boolean;
  /** Guard chat labels: Guardr · Guard · Name */
  guardChatLabels?: boolean;
  /** Client chat labels: Guardr · Role · Name */
  clientChatLabels?: boolean;
  /** Who is reading — staff names are hidden from clients and guards. */
  viewerRole?: PlatformRole;
  /** When provided, shows delete on messages the viewer may remove. */
  onDeleteMessage?: (messageId: string) => void | Promise<void>;
  canDeleteMessage?: (msg: ChatBubbleMessage) => boolean;
}

// ── Helpers ───────────────────────────────────────────────────────

function formatChatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function bubbleTone(
  msg: ChatBubbleMessage,
  currentUserId: string,
  teamChat: boolean
): AppChatBubbleTone {
  const mine = msg.senderId === currentUserId;
  const staff = !teamChat && isStaffSender(msg.senderRole);
  if (staff) return 'staff';
  if (mine) return 'outgoing';
  return 'incoming';
}

function messageSenderLabel(
  msg: ChatBubbleMessage,
  staffChatLabels: boolean,
  guardChatLabels: boolean,
  clientChatLabels: boolean,
  viewerRole: PlatformRole
): string {
  if (staffChatLabels) return staffChatSenderLabel(msg.senderRole, msg.senderName, msg.senderId);
  if (guardChatLabels) {
    return communityChatSenderLabel(viewerRole, msg.senderRole, msg.senderName, 'Guard');
  }
  if (clientChatLabels) {
    return communityChatSenderLabel(viewerRole, msg.senderRole, msg.senderName, CUSTOMER_LABEL);
  }
  return chatSenderLabelForViewer(viewerRole, msg.senderRole, msg.senderName, msg.senderId);
}

function messageSender(
  msg: ChatBubbleMessage,
  staffChatLabels: boolean,
  guardChatLabels: boolean,
  clientChatLabels: boolean,
  viewerRole: PlatformRole
): AppChatSender | undefined {
  if (staffChatLabels) {
    if (isGuardrFieldTestSender(msg.senderId, msg.senderName)) {
      return { name: 'Guardr', showBrand: false };
    }
    const roleLabel = ROLE_LABELS[msg.senderRole] ?? msg.senderRole;
    const displayName = msg.senderName.trim() || 'Staff';
    return { name: displayName, roleLabel, showBrand: true };
  }
  if (guardChatLabels || clientChatLabels) {
    const roleLabel = ROLE_LABELS[msg.senderRole] ?? msg.senderRole;
    const peerFallback = guardChatLabels ? 'Guard' : CUSTOMER_LABEL;
    const displayName = displaySenderNameForViewer(
      viewerRole,
      msg.senderRole,
      msg.senderName,
      peerFallback
    );
    return { name: displayName, roleLabel, showBrand: true };
  }
  if (isStaffSender(msg.senderRole)) {
    const displayName = displaySenderNameForViewer(viewerRole, msg.senderRole, msg.senderName, 'Staff');
    return {
      name: displayName,
      roleLabel: isStaffRole(viewerRole) ? 'Staff' : staffRoleLabel(msg.senderRole),
      showBrand: true,
    };
  }
  return undefined;
}

// ── Main component ────────────────────────────────────────────────

export function ChatThreadPanel({
  messages,
  currentUserId,
  onSend,
  allowAttachments = true,
  placeholder = 'Type a message…',
  readOnly = false,
  readOnlyMessage = 'This conversation is closed.',
  headerNote,
  typingNames = [],
  teamChat = false,
  staffChatLabels = false,
  guardChatLabels = false,
  clientChatLabels = false,
  viewerRole = 'owner',
  onDeleteMessage,
  canDeleteMessage,
}: ChatThreadPanelProps) {
  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reactions, setReactions] = useState<Reactions>(new Map());
  const [replyTo, setReplyTo] = useState<ReplyContext | null>(null);
  const [pickerMsgId, setPickerMsgId] = useState<string | null>(null);
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const attachInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Close emoji picker on outside click
  useEffect(() => {
    if (!pickerMsgId) return;
    const handler = (e: MouseEvent) => {
      if (!pickerRef.current?.contains(e.target as Node)) {
        setPickerMsgId(null);
      }
    };
    document.addEventListener('mousedown', handler, true);
    return () => document.removeEventListener('mousedown', handler, true);
  }, [pickerMsgId]);

  const handleReact = (msgId: string, emoji: string) => {
    setReactions((prev) => {
      const next = new Map(prev);
      const existing = { ...(next.get(msgId) ?? {}) };
      const users = existing[emoji] ?? [];
      if (users.includes(currentUserId)) {
        const filtered = users.filter((id) => id !== currentUserId);
        if (filtered.length === 0) {
          delete existing[emoji];
        } else {
          existing[emoji] = filtered;
        }
      } else {
        existing[emoji] = [...users, currentUserId];
      }
      next.set(msgId, existing);
      return next;
    });
    setPickerMsgId(null);
  };

  const handleSend = async () => {
    if (readOnly || !onSend) return;
    if (!draft.trim() && !pendingAttachment) return;
    if (uploadingAttachment) return;
    setSubmitting(true);
    try {
      const text = draft.trim() || (pendingAttachment ? 'Shared an attachment' : '');
      const body = replyTo ? encodeReply(replyTo, text) : text;
      await onSend(body, pendingAttachment ?? undefined);
      setDraft('');
      setReplyTo(null);
      setPendingAttachment(null);
      setAttachmentError(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePickAttachment = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setAttachmentError(null);
    setUploadingAttachment(true);
    try {
      const uploaded = await uploadChatAttachment(file);
      setPendingAttachment(uploaded);
    } catch (error) {
      setAttachmentError(
        error instanceof Error ? error.message : 'Could not attach that file.'
      );
    } finally {
      setUploadingAttachment(false);
    }
  };

  return (
    <div className="app-chat-thread-shell flex flex-col h-full min-h-0">
      {headerNote && (
        <div className="shrink-0 px-4 py-2 border-b border-brand-border bg-brand-surface flex items-center justify-center">
          <p className="text-xs font-medium text-brand-text-muted text-center">{headerNote}</p>
        </div>
      )}

      <div className="app-chat-pane">
        {messages.length === 0 ? (
          <div className="app-chat-thread-empty">
            <div className="app-chat-thread-empty-icon">
              <MessageCircle className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <p className="app-chat-thread-empty-title">No messages yet</p>
            <p className="app-chat-thread-empty-hint">
              {readOnly ? 'This conversation is closed.' : 'Say hello to get started.'}
            </p>
          </div>
        ) : (
          <div className="app-chat-thread">
            {messages.map((msg, index) => {
              const tone = bubbleTone(msg, currentUserId, teamChat);
              const mine = msg.senderId === currentUserId;
              const firstInGrp = isFirstInGroup(messages, index);
              const lastInGrp = isLastInGroup(messages, index);
              const showDateSep = !isSameDayAsPrev(messages, index);
              const isStaff = tone === 'staff';

              const structuredSender = firstInGrp
                ? messageSender(msg, staffChatLabels, guardChatLabels, clientChatLabels, viewerRole)
                : undefined;
              const label =
                firstInGrp && !structuredSender && !mine
                  ? messageSenderLabel(msg, staffChatLabels, guardChatLabels, clientChatLabels, viewerRole)
                  : undefined;

              const groupClass =
                !firstInGrp && !lastInGrp
                  ? 'app-chat-bubble-gmid'
                  : !firstInGrp
                  ? 'app-chat-bubble-glast'
                  : !lastInGrp
                  ? 'app-chat-bubble-gfirst'
                  : '';

              const rowClass = [
                'app-chat-row',
                mine ? 'app-chat-row-outgoing' : 'app-chat-row-incoming',
                firstInGrp && !showDateSep ? 'app-chat-row-group-first' : '',
                !firstInGrp ? 'app-chat-row-chained' : '',
              ]
                .filter(Boolean)
                .join(' ');

              const avatarInitial = avatarInitialForSender(
                viewerRole,
                msg.senderRole,
                msg.senderName
              );

              const { text: bodyText, replyTo: parsedReply } = parseBody(msg.body);
              const maskedReply = parsedReply
                ? {
                    ...parsedReply,
                    senderName: maskReplySenderName(viewerRole, parsedReply.senderName, messages),
                  }
                : undefined;
              const msgReactions = reactions.get(msg.id) ?? {};
              const reactionEntries = Object.entries(msgReactions).filter(
                ([, users]) => users.length > 0
              );
              const hasReactions = reactionEntries.length > 0;

              const replyCtx: ReplyContext = {
                senderName: mine
                  ? 'You'
                  : displaySenderNameForViewer(
                      viewerRole,
                      msg.senderRole,
                      msg.senderName,
                      isStaff ? 'Staff' : 'User'
                    ),
                body: bodyText,
              };
              const deletable =
                !!onDeleteMessage && (canDeleteMessage?.(msg) ?? mine);

              const renderDeleteButton = () =>
                deletable ? (
                  <button
                    type="button"
                    className="app-chat-action-btn"
                    title="Delete message"
                    onClick={() => void onDeleteMessage!(msg.id)}
                    aria-label="Delete message"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                ) : null;

              return (
                <React.Fragment key={msg.id}>
                  {showDateSep && (
                    <div className="app-chat-date-sep">
                      <span>{dateSeparatorLabel(msg.createdAt)}</span>
                    </div>
                  )}

                  <div className={rowClass}>
                    {/* Avatar — incoming only */}
                    {!mine && (
                      <div className="app-chat-row-avatar">
                        {firstInGrp ? (
                          <div
                            className={`app-chat-avatar${isStaff ? ' app-chat-avatar-staff' : ''}`}
                          >
                            {avatarInitial}
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* Action buttons LEFT of bubble (outgoing) */}
                    {mine && !readOnly && (
                      <div className="app-chat-msg-actions">
                        <button
                          type="button"
                          className="app-chat-action-btn"
                          title="Reply"
                          onClick={() => setReplyTo(replyCtx)}
                          aria-label="Reply"
                        >
                          <CornerDownLeft className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          className="app-chat-action-btn"
                          title="React"
                          onClick={() =>
                            setPickerMsgId((prev) => (prev === msg.id ? null : msg.id))
                          }
                          aria-label="React with emoji"
                        >
                          <SmilePlus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        {renderDeleteButton()}
                      </div>
                    )}
                    {mine && readOnly && deletable && (
                      <div className="app-chat-msg-actions">{renderDeleteButton()}</div>
                    )}

                    {/* Bubble + reactions + picker container */}
                    <div className="app-chat-msg-wrap">
                      {/* Emoji picker */}
                      {pickerMsgId === msg.id && (
                        <div
                          ref={pickerRef}
                          className={`app-chat-emoji-picker ${mine ? 'app-chat-emoji-picker-right' : 'app-chat-emoji-picker-left'}`}
                          role="dialog"
                          aria-label="Choose a reaction"
                        >
                          {QUICK_REACTIONS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              className="app-chat-emoji-picker-btn"
                              onClick={() => handleReact(msg.id, emoji)}
                              aria-label={`React with ${emoji}`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}

                      <AppChatBubble
                        tone={tone}
                        sender={structuredSender}
                        senderLabel={label}
                        body={bodyText}
                        timestamp={lastInGrp ? formatChatTime(msg.createdAt) : undefined}
                        groupClass={groupClass}
                        replyTo={maskedReply}
                        readReceipt={mine && lastInGrp}
                      />

                      {msg.attachment ? (
                        <div
                          className={`app-chat-attachment${mine ? ' app-chat-attachment-right' : ''}`}
                        >
                          {isChatImageAttachment(msg.attachment) ? (
                            <a
                              href={attachmentHref(msg.attachment)}
                              target="_blank"
                              rel="noreferrer"
                              className="app-chat-attachment-link"
                            >
                              <img
                                src={attachmentHref(msg.attachment)}
                                alt={msg.attachment.name}
                                loading="lazy"
                                className="app-chat-attachment-image"
                              />
                            </a>
                          ) : (
                            <a
                              href={attachmentHref(msg.attachment)}
                              target="_blank"
                              rel="noreferrer"
                              download={msg.attachment.name}
                              className="app-chat-attachment-file"
                            >
                              <FileText className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                              <span className="app-chat-attachment-file-name">
                                {msg.attachment.name}
                              </span>
                              <span className="app-chat-attachment-file-size">
                                {formatAttachmentBytes(msg.attachment.bytes)}
                              </span>
                            </a>
                          )}
                        </div>
                      ) : null}

                      {/* Reactions */}
                      {hasReactions && (
                        <div
                          className={`app-chat-reactions${mine ? ' app-chat-reactions-right' : ''}`}
                        >
                          {reactionEntries.map(([emoji, users]) => (
                            <button
                              key={emoji}
                              type="button"
                              className={`app-chat-reaction-btn${users.includes(currentUserId) ? ' app-chat-reaction-btn-mine' : ''}`}
                              onClick={() => handleReact(msg.id, emoji)}
                              title={`${users.length} ${users.length === 1 ? 'reaction' : 'reactions'}`}
                            >
                              <span>{emoji}</span>
                              {users.length > 1 && (
                                <span className="app-chat-reaction-count">{users.length}</span>
                              )}
                            </button>
                          ))}
                          {!readOnly && (
                            <button
                              type="button"
                              className="app-chat-reaction-btn"
                              style={{ fontSize: '0.8125rem', padding: '0.1875rem 0.4375rem' }}
                              onClick={() =>
                                setPickerMsgId((prev) => (prev === msg.id ? null : msg.id))
                              }
                              aria-label="Add reaction"
                            >
                              +
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action buttons RIGHT of bubble (incoming) */}
                    {!mine && !readOnly && (
                      <div className="app-chat-msg-actions">
                        <button
                          type="button"
                          className="app-chat-action-btn"
                          title="Reply"
                          onClick={() => setReplyTo(replyCtx)}
                          aria-label="Reply"
                        >
                          <CornerDownLeft className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          className="app-chat-action-btn"
                          title="React"
                          onClick={() =>
                            setPickerMsgId((prev) => (prev === msg.id ? null : msg.id))
                          }
                          aria-label="React with emoji"
                        >
                          <SmilePlus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        {renderDeleteButton()}
                      </div>
                    )}
                    {!mine && readOnly && deletable && (
                      <div className="app-chat-msg-actions">{renderDeleteButton()}</div>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Typing indicator */}
        {typingNames.length > 0 && (
          <div className="app-chat-typing">
            <div className="app-chat-typing-bubble">
              <div className="app-chat-typing-dot" />
              <div className="app-chat-typing-dot" />
              <div className="app-chat-typing-dot" />
            </div>
            <span className="text-xs text-brand-text-muted">
              {typingNames.length === 1
                ? `${typingNames[0]} is typing…`
                : `${typingNames.slice(0, 2).join(', ')} are typing…`}
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {readOnly ? (
        <div className="app-chat-readonly-footer">
          <Lock className="w-3.5 h-3.5 shrink-0 opacity-60" strokeWidth={2} />
          <span>{readOnlyMessage}</span>
        </div>
      ) : (
        <>
          {(allowAttachments || pendingAttachment || attachmentError) && (
            <div className="app-chat-attach-bar">
              {allowAttachments ? (
                <button
                  type="button"
                  className="app-chat-attach-btn"
                  onClick={() => attachInputRef.current?.click()}
                  disabled={uploadingAttachment || submitting}
                  aria-label="Attach a photo or file"
                  title="Attach a photo or file"
                >
                  {uploadingAttachment ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Paperclip className="w-4 h-4" strokeWidth={2} />
                  )}
                </button>
              ) : null}
              <input
                ref={attachInputRef}
                type="file"
                accept={CHAT_FILE_ACCEPT}
                className="sr-only"
                onChange={(event) => void handlePickAttachment(event)}
              />
              {pendingAttachment ? (
                <span className="app-chat-attach-chip">
                  {isChatImageAttachment(pendingAttachment) ? (
                    <img
                      src={attachmentHref(pendingAttachment)}
                      alt=""
                      className="app-chat-attach-chip-thumb"
                    />
                  ) : (
                    <FileText className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  )}
                  <span className="app-chat-attach-chip-name">{pendingAttachment.name}</span>
                  <span className="app-chat-attach-chip-size">
                    {formatAttachmentBytes(pendingAttachment.bytes)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPendingAttachment(null)}
                    aria-label="Remove attachment"
                    className="app-chat-attach-chip-remove"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </button>
                </span>
              ) : null}
              {attachmentError ? (
                <span className="app-chat-attach-error" role="alert">
                  {attachmentError}
                </span>
              ) : null}
            </div>
          )}
          <AppChatComposer
            value={draft}
            onChange={setDraft}
            onSend={() => void handleSend()}
            placeholder={placeholder}
            disabled={submitting || uploadingAttachment}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(null)}
          />
        </>
      )}
    </div>
  );
}
