import React from 'react';
import type { SecurityGuard } from '../../types';
import {
  ADDITIONAL_DOCUMENTS_SECTION_BODY,
  ADDITIONAL_DOCUMENTS_SECTION_TITLE,
} from '../../lib/guardBsisActivationRequirements';
import {
  getAdditionalDocumentsSummary,
  getGuardAdditionalDocuments,
  type AdditionalDocumentItem,
} from '../../lib/guardAdditionalDocuments';
import { WfBadge } from '../ui/wireframe';

const TONE_CLASSES: Record<AdditionalDocumentItem['tone'], string> = {
  default: 'text-brand-text-muted',
  primary: 'text-brand-primary',
  success: 'text-emerald-400',
  warning: 'text-amber-400',
  danger: 'text-red-400',
};

interface GuardAdditionalDocumentsSectionProps {
  guard: SecurityGuard;
  /** Upload / edit cards for COI, extra insurance, and licenses (rendered by the caller). */
  children?: React.ReactNode;
}

/**
 * Provider profile "Additional documents" section — COI, extra insurance, and
 * licenses/certifications with their review and verification status.
 * Every document here is optional and never blocks the account.
 */
export function GuardAdditionalDocumentsSection({
  guard,
  children,
}: GuardAdditionalDocumentsSectionProps) {
  const items = getGuardAdditionalDocuments(guard);
  const summary = getAdditionalDocumentsSummary(guard);

  return (
    <section className="app-form-section space-y-3" aria-labelledby="additional-documents-heading">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2
              id="additional-documents-heading"
              className="text-sm font-semibold text-brand-primary"
            >
              {ADDITIONAL_DOCUMENTS_SECTION_TITLE}
            </h2>
            <WfBadge tone="default">Optional</WfBadge>
          </div>
          <p className="text-xs text-brand-text-muted leading-relaxed">
            {ADDITIONAL_DOCUMENTS_SECTION_BODY}
          </p>
        </div>
        <p className="text-xs text-brand-text-muted shrink-0">{summary}</p>
      </div>

      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.kind}
            className="flex items-start justify-between gap-3 rounded-lg border border-brand-border/70 px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-brand-text">{item.label}</p>
              <p className="text-xs text-brand-text-muted mt-0.5 leading-relaxed">
                {item.summary}
              </p>
            </div>
            <span
              className={`text-xs font-medium shrink-0 text-right ${TONE_CLASSES[item.tone]}`}
            >
              {item.statusLabel}
            </span>
          </li>
        ))}
      </ul>

      {children}
    </section>
  );
}
