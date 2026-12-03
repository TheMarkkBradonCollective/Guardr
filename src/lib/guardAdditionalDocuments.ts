import type { SecurityGuard } from '../types';
import { getSupplementalCredentialsOnFile } from './certMatching';
import {
  guardCoiOnFile,
  guardHasValidInsurance,
  guardInsuranceSubmitted,
  resolveInsuranceStatus,
} from './guardInsurance';
import {
  guardVehicleInsuranceOnFile,
  guardVehicleInsuranceSubmitted,
  resolveVehicleInsuranceStatus,
} from './guardVehicleInsurance';

/**
 * Optional documents shown in the provider profile's Additional documents section.
 * Guardr stores and reviews them, but none of them gate registration, profile
 * completion, approval, activation, or marketplace participation.
 */
export type AdditionalDocumentKind = 'coi' | 'additional-insurance' | 'license-or-certification';

export type AdditionalDocumentReviewStatus =
  | 'missing'
  | 'pending'
  | 'verified'
  | 'needs_update'
  | 'expired';

export interface AdditionalDocumentItem {
  kind: AdditionalDocumentKind;
  label: string;
  status: AdditionalDocumentReviewStatus;
  statusLabel: string;
  tone: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  summary: string;
  documentUrl?: string;
}

const STATUS_LABELS: Record<AdditionalDocumentReviewStatus, string> = {
  missing: 'Not added — optional',
  pending: 'Submitted — pending review',
  verified: 'Verified — on file',
  needs_update: 'Update requested',
  expired: 'Expired — replace when ready',
};

const STATUS_TONES: Record<AdditionalDocumentReviewStatus, AdditionalDocumentItem['tone']> = {
  missing: 'default',
  pending: 'warning',
  verified: 'success',
  needs_update: 'danger',
  expired: 'warning',
};

function coiReviewStatus(guard: Pick<SecurityGuard, 'insurancePolicy'>): AdditionalDocumentReviewStatus {
  const policy = guard.insurancePolicy;
  if (!policy || (!guardInsuranceSubmitted(guard) && !guardCoiOnFile(guard))) return 'missing';
  const status = resolveInsuranceStatus(policy);
  if (status === 'verified') return 'verified';
  if (status === 'expired') return 'expired';
  if (status === 'rejected' || policy.updateRequestedAt) return 'needs_update';
  return 'pending';
}

function additionalInsuranceReviewStatus(
  guard: Pick<SecurityGuard, 'vehicleInsurancePolicy'>
): AdditionalDocumentReviewStatus {
  const policy = guard.vehicleInsurancePolicy;
  if (!policy || (!guardVehicleInsuranceSubmitted(guard) && !guardVehicleInsuranceOnFile(guard))) {
    return 'missing';
  }
  const status = resolveVehicleInsuranceStatus(policy);
  if (status === 'verified') return 'verified';
  if (status === 'expired') return 'expired';
  if (status === 'rejected' || policy.updateRequestedAt) return 'needs_update';
  return 'pending';
}

/** COI, extra insurance, and licenses/certifications a guard has added so far. */
export function getGuardAdditionalDocuments(guard: SecurityGuard): AdditionalDocumentItem[] {
  const policy = guard.insurancePolicy;
  const coiStatus = coiReviewStatus(guard);
  const coiSummary = policy?.carrier?.trim()
    ? [policy.carrier.trim(), policy.policyNumber?.trim() ? `#${policy.policyNumber.trim()}` : '']
        .filter(Boolean)
        .join(' · ')
    : guardHasValidInsurance(guard)
      ? 'Certificate verified'
      : 'General liability certificate — add anytime';

  const vehiclePolicy = guard.vehicleInsurancePolicy;
  const additionalInsuranceStatus = additionalInsuranceReviewStatus(guard);
  const additionalInsuranceSummary = vehiclePolicy?.carrier?.trim()
    ? [vehiclePolicy.carrier.trim(), vehiclePolicy.policyNumber?.trim() ? `#${vehiclePolicy.policyNumber.trim()}` : '']
        .filter(Boolean)
        .join(' · ')
    : 'Vehicle/auto, professional (E&O), or other coverage';

  const extras = getSupplementalCredentialsOnFile(guard);
  const licenseStatus: AdditionalDocumentReviewStatus =
    extras.length === 0
      ? 'missing'
      : extras.every((entry) => entry.verified)
        ? 'verified'
        : 'pending';
  const licenseSummary =
    extras.length > 0
      ? `${extras.length} license${extras.length === 1 ? '' : 's'} or certification${extras.length === 1 ? '' : 's'} on file`
      : 'BSIS permits, firearms permits, and other licenses';

  return [
    {
      kind: 'coi',
      label: 'Certificate of Insurance (COI)',
      status: coiStatus,
      statusLabel: STATUS_LABELS[coiStatus],
      tone: STATUS_TONES[coiStatus],
      summary: coiSummary,
      documentUrl: policy?.documentUrl?.trim() || undefined,
    },
    {
      kind: 'additional-insurance',
      label: 'Additional insurance documents',
      status: additionalInsuranceStatus,
      statusLabel: STATUS_LABELS[additionalInsuranceStatus],
      tone: STATUS_TONES[additionalInsuranceStatus],
      summary: additionalInsuranceSummary,
      documentUrl: vehiclePolicy?.documentUrl?.trim() || undefined,
    },
    {
      kind: 'license-or-certification',
      label: 'Licenses and certifications',
      status: licenseStatus,
      statusLabel: STATUS_LABELS[licenseStatus],
      tone: STATUS_TONES[licenseStatus],
      summary: licenseSummary,
    },
  ];
}

export function guardHasAdditionalDocument(
  guard: SecurityGuard,
  kind: AdditionalDocumentKind
): boolean {
  return getGuardAdditionalDocuments(guard).some(
    (item) => item.kind === kind && item.status !== 'missing'
  );
}

/** e.g. "2 of 3 additional documents added" — informational only. */
export function getAdditionalDocumentsSummary(guard: SecurityGuard): string {
  const items = getGuardAdditionalDocuments(guard);
  const added = items.filter((item) => item.status !== 'missing').length;
  if (added === 0) return 'No additional documents added — all optional';
  return `${added} of ${items.length} additional documents added`;
}

/**
 * Assignment-specific document requirements (for example a client who contractually
 * requires current general liability COI on site, or driving work that requires auto
 * insurance). These are checked per assignment and never gate onboarding.
 */
export type AssignmentDocumentRequirement = 'coi' | 'vehicle-insurance';

const ASSIGNMENT_REQUIREMENT_LABELS: Record<AssignmentDocumentRequirement, string> = {
  coi: 'Certificate of Insurance (COI)',
  'vehicle-insurance': 'Vehicle insurance',
};

function meetsAssignmentRequirement(
  guard: SecurityGuard,
  requirement: AssignmentDocumentRequirement
): boolean {
  if (requirement === 'coi') return guardHasValidInsurance(guard);
  const policy = guard.vehicleInsurancePolicy;
  return !!policy && resolveVehicleInsuranceStatus(policy) === 'verified';
}

export interface AssignmentDocumentCheck {
  requirement: AssignmentDocumentRequirement;
  label: string;
  met: boolean;
}

/** Optional per-assignment document checks — only a specific job can require these. */
export function checkAssignmentDocumentRequirements(
  guard: SecurityGuard,
  requirements: AssignmentDocumentRequirement[]
): { checks: AssignmentDocumentCheck[]; met: boolean } {
  const checks = requirements.map((requirement) => ({
    requirement,
    label: `${ASSIGNMENT_REQUIREMENT_LABELS[requirement]} required for this assignment`,
    met: meetsAssignmentRequirement(guard, requirement),
  }));
  return { checks, met: checks.every((check) => check.met) };
}
