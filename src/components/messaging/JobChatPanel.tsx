import React from 'react';
import { JobChatMessage, JobChatThread, SecurityRequest, SessionUser } from '../../types';
import {
  canParticipateInJobChat,
  isJobChatReadOnly,
  messagesForThread,
} from '../../lib/jobChat';
import { canDeleteChatMessage } from '../../lib/chatPermissions';
import { ChatThreadPanel, type ChatBubbleMessage } from './ChatThreadPanel';
import { AppChatHeader } from '../ui/app/AppPrimitives';

interface JobChatPanelProps {
  request: Pick<SecurityRequest, 'id' | 'status' | 'clientId' | 'assignedGuardId' | 'guardSlots' | 'title' | 'siteName' | 'location' | 'guardsNeeded'>;
  thread: JobChatThread | null;
  messages: JobChatMessage[];
  currentUser: SessionUser;
  onSend: (
    body: string,
    attachment?: JobChatMessage['attachment']
  ) => void | Promise<void>;
  onDeleteMessage?: (messageId: string) => void | Promise<void>;
  onBack?: () => void;
  compact?: boolean;
  hideBackOnDesktop?: boolean;
  hideShellHeader?: boolean;
}

export function JobChatPanel({
  request,
  thread,
  messages,
  currentUser,
  onSend,
  onDeleteMessage,
  onBack,
  compact = false,
  hideBackOnDesktop = false,
  hideShellHeader = false,
}: JobChatPanelProps) {
  const canChat = canParticipateInJobChat(currentUser, request);
  const readOnly = isJobChatReadOnly(request) || thread?.status === 'archived';
  const threadMessages = thread ? messagesForThread(messages, thread.id) : [];

  if (!canChat && !readOnly) {
    return (
      <p className="text-sm text-brand-text-muted text-center py-8 px-4">
        Job chat opens once guards are confirmed and the job is active.
      </p>
    );
  }

  const headerSubtitle = readOnly
    ? 'Archived'
    : request.location ?? undefined;

  return (
    <div className={`flex flex-col ${compact ? 'h-[420px]' : 'h-full'} min-h-0 bg-brand-bg`}>
      {!compact && onBack && !hideShellHeader && (
        <AppChatHeader
          title={request.title}
          subtitle={headerSubtitle}
          onBack={onBack}
          hideBackOnDesktop={hideBackOnDesktop}
        />
      )}
      <ChatThreadPanel
        messages={threadMessages}
        currentUserId={currentUser.id}
        viewerRole={currentUser.role}
        onSend={onSend}
        onDeleteMessage={onDeleteMessage}
        canDeleteMessage={(msg: ChatBubbleMessage) =>
          canDeleteChatMessage(currentUser, msg, 'job_chat')
        }
        placeholder="Message about this job…"
        readOnly={readOnly || !canChat}
        readOnlyMessage="Job chat is closed. Contact support if you need help."
      />
    </div>
  );
}
