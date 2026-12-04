import { getSupabaseAdmin } from '../../../db/adminClient.ts';
import type { AppDb } from '../../../db/adminClient.ts';
import type { VercelRequest, VercelResponse } from '../../types.ts';
import { canDeleteGroupChatMessage } from './chatDeleteAuth';
import {
  attachmentColumns,
  mapAttachment,
  parseMessageAttachment,
  resolveMessageBody,
} from './attachments.ts';

type PlatformRole = 'client' | 'guard' | 'support' | 'moderator' | 'administrator' | 'manager' | 'director' | 'owner';

type StaffDbRow = {
  id: string;
  email: string;
  staff_role?: 'Founder' | 'Owner' | 'Director' | 'Manager' | 'Administrator' | 'Moderator' | 'Support';
};

type GuardDbRow = {
  id: string;
  email: string;
  is_staff?: boolean | null;
  user_status?: string | null;
  migrated_to_staff_at?: string | null;
};

function asStaffRow(data: Record<string, unknown> | null): StaffDbRow | null {
  if (!data || typeof data.id !== 'string' || typeof data.email !== 'string') return null;
  return data as StaffDbRow;
}

function asGuardRow(data: Record<string, unknown> | null): GuardDbRow | null {
  if (!data || typeof data.id !== 'string' || typeof data.email !== 'string') return null;
  return data as GuardDbRow;
}

function resolvePlatformRole(input: {
  isStaff?: boolean;
  staffRole?: 'Founder' | 'Owner' | 'Director' | 'Manager' | 'Administrator' | 'Moderator' | 'Support';
  legacyRole?: string;
}): PlatformRole {
  if (input.legacyRole === 'client') return 'client';
  if (input.isStaff && input.staffRole) {
    switch (input.staffRole) {
      case 'Founder':
      case 'Owner':
        return 'owner';
      case 'Director':
        return 'director';
      case 'Manager':
        return 'manager';
      case 'Administrator':
        return 'administrator';
      case 'Moderator':
        return 'moderator';
      case 'Support':
        return 'support';
    }
  }
  if (input.legacyRole === 'auditor') return 'moderator';
  if (input.legacyRole === 'staff') return 'administrator';
  return 'guard';
}

function isStaffPlatformRole(role: PlatformRole): boolean {
  return (
    role === 'support' ||
    role === 'moderator' ||
    role === 'administrator' ||
    role === 'manager' ||
    role === 'director' ||
    role === 'owner'
  );
}

interface GuardChatSession {
  userId: string;
  email: string;
  platformRole: PlatformRole;
  canPost: boolean;
}

async function verifyStaffSession(
  db: AppDb,
  credentials: { userId: string; email: string; role: string } | null | undefined
): Promise<GuardChatSession | null> {
  if (!credentials?.userId || !credentials?.email || !credentials?.role) {
    return null;
  }

  const email = credentials.email.trim().toLowerCase();
  const { userId } = credentials;

  let { data, error } = await db
    .from('staff')
    .select('id, email, staff_role')
    .eq('id', userId)
    .maybeSingle();

  if (!data && !error) {
    const byEmail = await db
      .from('staff')
      .select('id, email, staff_role')
      .eq('email', email)
      .maybeSingle();
    data = byEmail.data ?? null;
    error = byEmail.error ?? null;
  }

  if (!data && error?.code === '42P01') return null;
  const staff = asStaffRow(data);
  if (!staff || staff.email.toLowerCase() !== email) return null;

  const platformRole = resolvePlatformRole({
    isStaff: true,
    staffRole: staff.staff_role ?? undefined,
    legacyRole: 'staff',
  });

  if (!isStaffPlatformRole(platformRole)) return null;

  return { userId: staff.id, email, platformRole, canPost: true };
}

async function verifyActiveGuardSession(
  db: AppDb,
  credentials: { userId: string; email: string; role: string } | null | undefined,
  options: { requireActive: boolean }
): Promise<GuardChatSession | null> {
  if (!credentials?.userId || !credentials?.email || !credentials?.role) {
    return null;
  }

  const email = credentials.email.trim().toLowerCase();
  const { userId } = credentials;

  let { data, error } = await db
    .from('guards')
    .select('id, email, is_staff, user_status, migrated_to_staff_at')
    .eq('id', userId)
    .maybeSingle();

  if (!data && !error) {
    const byEmail = await db
      .from('guards')
      .select('id, email, is_staff, user_status, migrated_to_staff_at')
      .eq('email', email)
      .maybeSingle();
    data = byEmail.data ?? null;
    error = byEmail.error ?? null;
  }

  if (!data && error?.code === '42P01') return null;
  const guard = asGuardRow(data);
  if (!guard || guard.email.toLowerCase() !== email) return null;
  if (guard.migrated_to_staff_at || guard.is_staff) return null;

  const platformRole = resolvePlatformRole({ legacyRole: 'guard' });
  const isActive = guard.user_status === 'active';
  if (options.requireActive && !isActive) return null;

  return {
    userId: guard.id,
    email,
    platformRole,
    canPost: isActive,
  };
}

async function verifyGuardChatSession(
  db: AppDb,
  credentials: { userId: string; email: string; role: string } | null | undefined,
  options: { requirePost: boolean }
): Promise<GuardChatSession | null> {
  const staff = await verifyStaffSession(db, credentials);
  if (staff) return staff;

  return verifyActiveGuardSession(db, credentials, {
    requireActive: options.requirePost,
  });
}

interface GuardMessageRow {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  body: string;
  created_at: string;
  attachment_key?: string | null;
  attachment_name?: string | null;
  attachment_type?: string | null;
  attachment_bytes?: number | null;
}


function mapRow(row: GuardMessageRow) {
  return {
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderRole: row.sender_role,
    body: row.body,
    createdAt: row.created_at,
    attachment: mapAttachment(row),
  };
}

function missingGuardMessagesTable(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('guard_messages') ||
    lower.includes('does not exist') ||
    lower.includes('42p01')
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const db = await getSupabaseAdmin();
    if (!db) {
      return res.status(503).json({ error: 'Database is not configured' });
    }

    if (req.method === 'GET') {
      const query = req.query as { userId?: string; email?: string; role?: string };
      const session = await verifyGuardChatSession(
        db,
        {
          userId: String(query.userId ?? ''),
          email: String(query.email ?? ''),
          role: String(query.role ?? ''),
        },
        { requirePost: false }
      );
      if (!session) {
        return res.status(401).json({ error: 'Unauthorized — staff or active guard sign-in required' });
      }

      const { data, error } = await db
        .from('guard_messages')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        if (missingGuardMessagesTable(error.message)) {
          return res.status(500).json({
            error:
              'guard_messages table is missing. Run supabase/complete_schema_setup.sql in the Supabase SQL Editor',
          });
        }
        return res.status(500).json({ error: error.message });
      }

      return res.status(200).json({
        messages: (data ?? []).map((row) => mapRow(row as unknown as GuardMessageRow)),
      });
    }

    if (req.method === 'POST') {
      const body = (req.body ?? {}) as {
        userId?: string;
        email?: string;
        role?: string;
        message?: {
          id?: string;
          senderId?: string;
          senderName?: string;
          senderRole?: string;
          body?: string;
          createdAt?: string;
          attachment?: { key?: string; name?: string; type?: string; bytes?: number };
        };
      };

      const session = await verifyGuardChatSession(
        db,
        {
          userId: body.userId ?? '',
          email: body.email ?? '',
          role: body.role ?? '',
        },
        { requirePost: true }
      );
      if (!session) {
        return res.status(401).json({ error: 'Unauthorized — staff or active guard sign-in required' });
      }
      if (!session.canPost) {
        return res.status(403).json({ error: 'Only active guards and staff can post to guard chat' });
      }

      const message = body.message;
      const attachmentResult = parseMessageAttachment(message?.attachment, {
        profileKind: isStaffPlatformRole(session.platformRole) ? 'staff' : 'guard',
        profileId: session.userId,
      });
      if (attachmentResult.error) {
        return res.status(400).json({ error: attachmentResult.error });
      }
      const resolvedBody = resolveMessageBody(message?.body, attachmentResult.attachment);
      if (!message?.id || !message.senderName || !message.senderRole || !resolvedBody) {
        return res.status(400).json({ error: 'Valid message payload is required' });
      }
      if (message.senderId && message.senderId !== session.userId) {
        return res.status(403).json({ error: 'Sender does not match signed-in account' });
      }

      const { error } = await db.from('guard_messages').upsert({
        id: message.id,
        sender_id: session.userId,
        sender_name: message.senderName,
        sender_role: message.senderRole,
        body: resolvedBody,
        created_at: message.createdAt ?? new Date().toISOString(),
        ...attachmentColumns(attachmentResult.attachment),
      });

      if (error) {
        if (missingGuardMessagesTable(error.message)) {
          return res.status(500).json({
            error:
              'guard_messages table is missing. Run supabase/complete_schema_setup.sql in the Supabase SQL Editor',
          });
        }
        return res.status(500).json({ error: error.message });
      }

      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const body = (req.body ?? {}) as {
        userId?: string;
        email?: string;
        role?: string;
        messageId?: string;
      };

      const session = await verifyGuardChatSession(
        db,
        {
          userId: body.userId ?? '',
          email: body.email ?? '',
          role: body.role ?? '',
        },
        { requirePost: false }
      );
      if (!session) {
        return res.status(401).json({ error: 'Unauthorized — staff or guard sign-in required' });
      }

      const messageId = body.messageId?.trim();
      if (!messageId) {
        return res.status(400).json({ error: 'messageId is required' });
      }

      const { data: row, error: fetchError } = await db
        .from('guard_messages')
        .select('id, sender_id, sender_role')
        .eq('id', messageId)
        .maybeSingle();

      if (fetchError) {
        return res.status(500).json({ error: fetchError.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Message not found' });
      }

      if (
        !canDeleteGroupChatMessage({
          actorUserId: session.userId,
          actorRole: session.platformRole,
          senderId: String(row.sender_id),
          senderRole: String(row.sender_role),
        })
      ) {
        return res.status(403).json({ error: 'You cannot delete this message' });
      }

      const { error } = await db.from('guard_messages').delete().eq('id', messageId);
      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Guard messages request failed';
    console.error('Guard messages API error:', message, err);
    return res.status(500).json({ error: message });
  }
}
