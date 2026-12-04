import React, { useEffect, useMemo, useState } from 'react';
import {
  ClientMessage,
  GuardMessage,
  JobChatMessage,
  JobChatThread,
  SecurityGuard,
  SecurityRequest,
  SessionUser,
  StaffMessage,
  SupportTicket,
  SupportTicketStatus,
} from '../../types';
import { sortedGuardMessages, canPostToGuardChat } from '../../lib/guardMessenger';
import { sortedClientMessages, canPostToClientChat } from '../../lib/clientMessenger';
import { threadForRequest } from '../../lib/jobChat';
import { buildStaffInboxRows, InboxRow } from '../../lib/messagesInbox';
import {
  SUPPORT_STATUS_LABEL,
  supportStatusLabel,
} from '../../lib/support';
import { ROLE_LABELS } from '../../lib/permissions';
import { sortedStaffMessages } from '../../lib/staffMessenger';
import { canDeleteChatMessage } from '../../lib/chatPermissions';
import { JobChatPanel } from '../messaging/JobChatPanel';
import { ChatThreadPanel, type ChatBubbleMessage } from '../messaging/ChatThreadPanel';
import { MessagesConversationFacts, MessagesHubLayout } from '../messaging/MessagesHubLayout';
import { MessagesInboxTabs } from '../messaging/MessagesInboxTabs';
import { AppChatHeader, AppEmptyState, AppInboxList, AppInboxRow } from '../ui/app/AppPrimitives';
import { MessagesSearchField, MessagesUnreadBadge } from '../messaging/MessagesInboxTools';
import { filterConversationRows } from '../../lib/conversationSearch';
import { unreadCount } from '../../lib/unreadCounts';
import { useConversationReadState } from '../../hooks/useConversationReadState';
import { WfBadge } from '../ui/wireframe';
import { useLayoutFormFactor } from '../../surfaces';
import { EMPTY_MESSAGES_CHROME, type MessagesChrome } from '../../lib/messagesChrome';
import {
  Briefcase,
  FileText,
  LifeBuoy,
  MessageCircle,
  MessagesSquare,
  Users,
} from 'lucide-react';

type StaffMessageSelection =
  | { kind: 'staff-channel' }
  | { kind: 'guard-channel' }
  | { kind: 'client-channel' }
  | { kind: 'job'; requestId: string }

type InboxTab = 'team' | 'jobs';

interface StaffMessagesPanelProps {
  requests: SecurityRequest[];
  guards: SecurityGuard[];
  threads: JobChatThread[];
  messages: JobChatMessage[];
  staffMessages: StaffMessage[];
  guardMessages?: GuardMessage[];
  clientMessages?: ClientMessage[];
  supportTickets: SupportTicket[];
  currentUser: SessionUser;
  onSendJobChat: (
    requestId: string,
    body: string,
    attachment?: import('../../types').MessageAttachment
  ) => void | Promise<void>;
  onSendStaffMessage: (
    body: string,
    attachment?: import('../../types').MessageAttachment
  ) => void | Promise<void>;
  onDeleteStaffMessage?: (messageId: string) => void | Promise<void>;
  onSendGuardMessage?: (
    body: string,
    attachment?: import('../../types').MessageAttachment
  ) => void | Promise<void>;
  onDeleteGuardMessage?: (messageId: string) => void | Promise<void>;
  onSendClientMessage?: (
    body: string,
    attachment?: import('../../types').MessageAttachment
  ) => void | Promise<void>;
  onDeleteClientMessage?: (messageId: string) => void | Promise<void>;
  onDeleteJobChatMessage?: (messageId: string) => void | Promise<void>;
  onSendSupportMessage: (ticketId: string, body: string) => void | Promise<void>;
  onUpdateSupportStatus: (ticketId: string, status: SupportTicketStatus) => void | Promise<void>;
  selectedJobChatRequestId?: string | null;
  onSelectedJobChatRequestIdChange?: (requestId: string | null) => void;
  selectedSupportTicketId?: string | null;
  onSelectedSupportTicketIdChange?: (ticketId: string | null) => void;
  initialJobChatRequestId?: string | null;
  initialStaffMessagesTab?: 'team' | 'jobs' | null;
  initialSupportTicketId?: string | null;
  onDetailOpenChange?: (open: boolean) => void;
  onMessagesChromeChange?: (chrome: MessagesChrome) => void;
}

function formatInboxMeta(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function StaffMessagesPanel({
  requests,
  guards,
  threads,
  messages,
  staffMessages,
  guardMessages = [],
  clientMessages = [],
  supportTickets,
  currentUser,
  onSendJobChat,
  onSendStaffMessage,
  onDeleteStaffMessage,
  onSendGuardMessage,
  onDeleteGuardMessage,
  onSendClientMessage,
  onDeleteClientMessage,
  onDeleteJobChatMessage,
  onSendSupportMessage,
  onUpdateSupportStatus,
  selectedJobChatRequestId,
  onSelectedJobChatRequestIdChange,
  selectedSupportTicketId,
  onSelectedSupportTicketIdChange,
  initialJobChatRequestId = null,
  initialStaffMessagesTab = null,
  initialSupportTicketId = null,
  onDetailOpenChange,
  onMessagesChromeChange,
}: StaffMessagesPanelProps) {
  const formFactor = useLayoutFormFactor();
  const splitView = formFactor === 'tablet' || formFactor === 'desktop';
  const [selection, setSelection] = useState<StaffMessageSelection | null>(() => {
    if (initialJobChatRequestId) return { kind: 'job', requestId: initialJobChatRequestId };
    return null;
  });

  const [activeTab, setActiveTab] = useState<InboxTab>(() => {
    if (initialStaffMessagesTab === 'jobs' || initialJobChatRequestId) return 'jobs';
    return 'team';
  });

  useEffect(() => {
    if (!initialJobChatRequestId) return;
    setActiveTab('jobs');
    setSelection({ kind: 'job', requestId: initialJobChatRequestId });
    onSelectedJobChatRequestIdChange?.(initialJobChatRequestId);
  }, [initialJobChatRequestId, onSelectedJobChatRequestIdChange]);

  const staffUpdatedAt = useMemo(() => {
    const sorted = sortedStaffMessages(staffMessages);
    return sorted[sorted.length - 1]?.createdAt;
  }, [staffMessages]);

  const guardUpdatedAt = useMemo(() => {
    const sorted = sortedGuardMessages(guardMessages);
    return sorted[sorted.length - 1]?.createdAt;
  }, [guardMessages]);

  const clientUpdatedAt = useMemo(() => {
    const sorted = sortedClientMessages(clientMessages);
    return sorted[sorted.length - 1]?.createdAt;
  }, [clientMessages]);

  const allRows = useMemo(
    () =>
      buildStaffInboxRows({
        requests,
        guards,
        jobChatThreads: threads,
        jobChatMessages: messages,
        supportTickets,
        staffMessagesUpdatedAt: staffUpdatedAt,
        guardMessagesUpdatedAt: guardUpdatedAt,
        clientMessagesUpdatedAt: clientUpdatedAt,
      }),
    [requests, guards, threads, messages, supportTickets, staffUpdatedAt, guardUpdatedAt, clientUpdatedAt]
  );

  const teamRows = useMemo(
    () =>
      allRows.filter(
        (r) =>
          r.channel === 'staff-community' ||
r.channel === 'guard-community' ||
          r.channel === 'client-community'
      ),
    [allRows]
  );
  const jobRows     = useMemo(() => allRows.filter((r) => r.channel === 'job'), [allRows]);

  const tabRows = useMemo((): InboxRow[] => {
    switch (activeTab) {
      case 'team':    return teamRows;
      case 'jobs':    return jobRows;
    }
  }, [activeTab, teamRows, jobRows]);

  const [searchQuery, setSearchQuery] = useState('');
  const { readState, markRead } = useConversationReadState(currentUser.id);

  /** Messages behind an inbox row — used for search previews and unread counts. */
  const messagesForRow = (row: InboxRow) => {
    if (row.channel === 'staff-community') return staffMessages ?? [];
    if (row.channel === 'guard-community') return guardMessages ?? [];
    if (row.channel === 'client-community') return clientMessages ?? [];
    if (row.channel === 'job' && row.requestId) {
      const thread = threadForRequest(threads, row.requestId);
      return thread ? messages.filter((m) => m.threadId === thread.id) : [];
    }
    return [];
  };

  const unreadForRow = (row: InboxRow): number =>
    unreadCount(messagesForRow(row), readState[row.id], currentUser.id);

  const visibleRows = useMemo(
    () => filterConversationRows(tabRows, searchQuery),
    [tabRows, searchQuery],
  );

  const selectRow = (row: InboxRow) => {
    markRead(row.id, messagesForRow(row));
    if (row.channel === 'staff-community') {
      setSelection({ kind: 'staff-channel' });
      onSelectedJobChatRequestIdChange?.(null);
      return;
    }
    if (row.channel === 'guard-community') {
      setSelection({ kind: 'guard-channel' });
      onSelectedJobChatRequestIdChange?.(null);
      return;
    }
    if (row.channel === 'client-community') {
      setSelection({ kind: 'client-channel' });
      onSelectedJobChatRequestIdChange?.(null);
      return;
    }
    if (row.requestId) {
      setSelection({ kind: 'job', requestId: row.requestId });
      onSelectedJobChatRequestIdChange?.(row.requestId);
    }
  };

  const clearSelection = () => {
    setSelection(null);
    onSelectedJobChatRequestIdChange?.(null);
  };

  const effectiveSelection: StaffMessageSelection | null = selection;

  const hasSelection = !!effectiveSelection;
  const embedHeaderInShell = !splitView && hasSelection;

  useEffect(() => {
    onDetailOpenChange?.(formFactor === 'mobile' && hasSelection);
  }, [formFactor, hasSelection, onDetailOpenChange]);

  const isRowSelected = (row: InboxRow) => {
    if (row.channel === 'staff-community' && effectiveSelection?.kind === 'staff-channel') return true;
    if (row.channel === 'guard-community' && effectiveSelection?.kind === 'guard-channel') return true;
    if (row.channel === 'client-community' && effectiveSelection?.kind === 'client-channel') return true;
    if (row.requestId && effectiveSelection?.kind === 'job' && effectiveSelection.requestId === row.requestId) return true;
    return false;
  };

  const inboxTabs = (
    <MessagesInboxTabs
      activeTab={activeTab}
      onTabChange={(tabId) => setActiveTab(tabId as InboxTab)}
      tabs={[
        { id: 'team', label: 'Team', icon: <Users className="w-3.5 h-3.5" strokeWidth={2} /> },
        { id: 'jobs', label: 'Jobs', icon: <Briefcase className="w-3.5 h-3.5" strokeWidth={2} /> },
      ]}
    />
  );

  useEffect(() => {
    if (!onMessagesChromeChange) return;

    const extension = !embedHeaderInShell ? inboxTabs : null;
    let override: React.ReactNode | null = null;

    if (embedHeaderInShell && effectiveSelection) {
      if (effectiveSelection.kind === 'staff-channel') {
        override = (
          <AppChatHeader title="Staff chat" subtitle="Internal team channel" onBack={clearSelection} />
        );
      } else if (effectiveSelection.kind === 'guard-channel') {
        override = (
          <AppChatHeader title="Guard chat" subtitle="All-guards community channel" onBack={clearSelection} />
        );
      } else if (effectiveSelection.kind === 'client-channel') {
        override = (
          <AppChatHeader title="Customer chat" subtitle="All customers community channel" onBack={clearSelection} />
        );
      } else if (effectiveSelection.kind === 'job') {
        const request = requests.find((r) => r.id === effectiveSelection.requestId);
        if (request) {
          override = (
            <AppChatHeader
              title={request.title}
              subtitle={request.location ?? undefined}
              onBack={clearSelection}
            />
          );
        }
      }
    }

    onMessagesChromeChange({ extension, override });
    return () => onMessagesChromeChange(EMPTY_MESSAGES_CHROME);
  }, [
    onMessagesChromeChange,
    embedHeaderInShell,
    activeTab,
    teamRows.length,
    jobRows.length,
    effectiveSelection,
    requests,
  ]);

  const header = inboxTabs;

  // ── List ───────────────────────────────────────────────
  const list = (
    <>
      {tabRows.length > 0 ? (
        <MessagesSearchField
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={activeTab === 'jobs' ? 'Search job chats' : 'Search team chat'}
          resultCount={visibleRows.length}
          totalCount={tabRows.length}
        />
      ) : null}

      {visibleRows.length === 0 ? (
        <AppEmptyState
          dashed
          icon={<MessageCircle className="w-5 h-5" />}
          title={activeTab === 'jobs' ? 'No job chats' : 'No team conversations'}
        >
          {activeTab === 'jobs'
            ? 'Job chats appear here when a guard is assigned to a booking.'
            : 'Staff chat and job threads appear here.'}
        </AppEmptyState>
      ) : (
        <AppInboxList>
          {visibleRows.map((row) => (
            <AppInboxRow
              key={row.id}
              title={row.title}
              subtitle={row.subtitle}
              preview={row.preview}
              meta={formatInboxMeta(row.updatedAt)}
              selected={isRowSelected(row)}
              unread={unreadForRow(row) > 0}
              leading={
                row.channel === 'staff-community' ? (
                  <MessagesSquare className="w-5 h-5 text-brand-primary" />
                ) : row.channel === 'guard-community' ? (
                  <MessageCircle className="w-5 h-5 text-brand-primary" />
                ) : row.channel === 'client-community' ? (
                  <MessageCircle className="w-5 h-5 text-brand-primary" />
                ) : row.channel === 'job' ? (
                  <Briefcase className="w-5 h-5 text-brand-primary" />
                ) : undefined
              }
              badges={
                row.badge || unreadForRow(row) > 0 ? (
                  <>
                    <MessagesUnreadBadge count={unreadForRow(row)} />
                    {row.badge ? (
                      <WfBadge tone={row.badgeTone ?? 'default'}>{row.badge}</WfBadge>
                    ) : null}
                  </>
                ) : undefined
              }
              onClick={() => selectRow(row)}
            />
          ))}
        </AppInboxList>
      )}
    </>
  );

  // ── Detail view ────────────────────────────────────────
  const detailView = (() => {
    if (!effectiveSelection) return null;

    if (effectiveSelection.kind === 'guard-channel') {
      const canPostGuardChat = Boolean(onSendGuardMessage) && canPostToGuardChat(currentUser);
      return (
        <div className="flex flex-col h-full min-h-0 app-full-page-screen">
          {!embedHeaderInShell && (
            <AppChatHeader
              title="Guard chat"
              subtitle="All-guards community channel"
              onBack={clearSelection}
              hideBackOnDesktop
            />
          )}
          <div className="flex-1 min-h-0">
            <ChatThreadPanel
              messages={sortedGuardMessages(guardMessages)}
              currentUserId={currentUser.id}
              viewerRole={currentUser.role}
              onSend={
                canPostGuardChat && onSendGuardMessage
                  ? (body, attachment) => onSendGuardMessage(body, attachment)
                  : undefined
              }
              onDeleteMessage={onDeleteGuardMessage}
              canDeleteMessage={(msg: ChatBubbleMessage) =>
                canDeleteChatMessage(currentUser, msg, 'guard')
              }
              placeholder="Message the guard community…"
              guardChatLabels
              readOnly={!canPostGuardChat}
              readOnlyMessage="Guard chat is open to active guards and staff moderators."
            />
          </div>
        </div>
      );
    }

    if (effectiveSelection.kind === 'client-channel') {
      const canPostClientChat = Boolean(onSendClientMessage) && canPostToClientChat(currentUser);
      return (
        <div className="flex flex-col h-full min-h-0 app-full-page-screen">
          {!embedHeaderInShell && (
            <AppChatHeader
              title="Customer chat"
              subtitle="All-clients community channel"
              onBack={clearSelection}
              hideBackOnDesktop
            />
          )}
          <div className="flex-1 min-h-0">
            <ChatThreadPanel
              messages={sortedClientMessages(clientMessages)}
              currentUserId={currentUser.id}
              viewerRole={currentUser.role}
              onSend={
                canPostClientChat && onSendClientMessage
                  ? (body, attachment) => onSendClientMessage(body, attachment)
                  : undefined
              }
              onDeleteMessage={onDeleteClientMessage}
              canDeleteMessage={(msg: ChatBubbleMessage) =>
                canDeleteChatMessage(currentUser, msg, 'client')
              }
              placeholder="Message the client community…"
              clientChatLabels
              readOnly={!canPostClientChat}
              readOnlyMessage="Customer chat is open to active customers and staff moderators."
            />
          </div>
        </div>
      );
    }

    if (effectiveSelection.kind === 'staff-channel') {
      return (
        <div className="flex flex-col h-full min-h-0 app-full-page-screen">
          {!embedHeaderInShell && (
            <AppChatHeader
              title="Staff chat"
              subtitle="Internal team channel"
              onBack={clearSelection}
              hideBackOnDesktop
            />
          )}
          <div className="flex-1 min-h-0">
            <ChatThreadPanel
              messages={sortedStaffMessages(staffMessages)}
              currentUserId={currentUser.id}
              onSend={(body, attachment) => onSendStaffMessage(body, attachment)}
              onDeleteMessage={onDeleteStaffMessage}
              canDeleteMessage={(msg: ChatBubbleMessage) =>
                canDeleteChatMessage(currentUser, msg, 'staff')
              }
              placeholder="Message the Guardr team…"
              staffChatLabels
            />
          </div>
        </div>
      );
    }

    if (effectiveSelection.kind === 'job') {
      const request = requests.find((r) => r.id === effectiveSelection.requestId);
      if (!request) return null;
      return (
        <JobChatPanel
          request={request}
          thread={threadForRequest(threads, request.id) ?? null}
          messages={messages}
          currentUser={currentUser}
          onSend={(body, attachment) => onSendJobChat(request.id, body, attachment)}
          onDeleteMessage={onDeleteJobChatMessage}
          onBack={clearSelection}
          hideBackOnDesktop
          hideShellHeader={embedHeaderInShell}
        />
      );
    }

    return null;
  })();

  return (
    <MessagesHubLayout
      header={header}
      list={list}
      detail={detailView ?? <div />}
      hasSelection={hasSelection && !!detailView}
      shellInboxHeader
      emptyDetailTitle="Select a conversation"
      emptyDetailHint="Staff channel and job threads"
      context={
        effectiveSelection?.kind === 'job' ? (
          <MessagesConversationFacts
            title={requests.find((request) => request.id === effectiveSelection.requestId)?.title ?? 'Job thread'}
            meta="Job thread"
          />
        ) : effectiveSelection?.kind === 'staff-channel' ? (
          <MessagesConversationFacts title="Staff channel" meta="Team" />
        ) : effectiveSelection?.kind === 'guard-channel' ? (
          <MessagesConversationFacts title="Guard channel" meta="Guards" />
        ) : effectiveSelection?.kind === 'client-channel' ? (
          <MessagesConversationFacts title="Client channel" meta="Clients" />
        ) : undefined
      }
    />
  );
}
