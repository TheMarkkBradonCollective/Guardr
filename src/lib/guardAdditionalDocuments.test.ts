import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { GuardInsurancePolicy, SecurityGuard } from '../types';
import {
  checkAssignmentDocumentRequirements,
  getAdditionalDocumentsSummary,
  getGuardAdditionalDocuments,
  guardHasAdditionalDocument,
} from './guardAdditionalDocuments.ts';
import { getGuardApplicationProgress } from './guardApplicationProgress.ts';
import { getGuardActivationChecklist } from './guardAccountActivation.ts';

function coiPolicy(overrides: Partial<GuardInsurancePolicy> = {}): GuardInsurancePolicy {
  return {
    id: 'ins-1',
    guardId: 'g1',
    carrier: 'Acme',
    policyNumber: 'POL-1',
    expiryDate: '2099-12-31',
    documentUrl: 'coi.jpg',
    status: 'verified',
    ...overrides,
  };
}

function newGuard(overrides: Partial<SecurityGuard> = {}): SecurityGuard {
  return {
    id: 'g1',
    name: 'New Guard',
    email: 'guard@test.com',
    phone: '',
    badgeNumber: '',
    certifications: [],
    experience: [],
    education: [],
    userStatus: 'pending',
    verified: false,
    isStaff: false,
    ...overrides,
  } as SecurityGuard;
}

describe('optional COI onboarding', () => {
  it('lets a brand-new guard exist without any COI document', () => {
    const guard = newGuard();
    assert.equal(guardHasAdditionalDocument(guard, 'coi'), false);
    assert.equal(getAdditionalDocumentsSummary(guard), 'No additional documents added — all optional');
    assert.equal(getGuardApplicationProgress(guard).totalRequirements, 4);
  });

  it('never treats a missing COI as an activation blocker', () => {
    const checklist = getGuardActivationChecklist(newGuard());
    assert.equal(checklist.insuranceVerified, false);
    assert.equal(
      checklist.staffActivationBlockers.some((blocker) => /insurance|COI/i.test(blocker)),
      false
    );
  });

  it('reports a COI added later with its review status', () => {
    const pending = newGuard({ insurancePolicy: coiPolicy({ status: 'pending' }) });
    const [coi] = getGuardAdditionalDocuments(pending);
    assert.equal(coi?.kind, 'coi');
    assert.equal(coi?.status, 'pending');
    assert.equal(coi?.statusLabel, 'Submitted — pending review');

    const verified = newGuard({ insurancePolicy: coiPolicy() });
    assert.equal(getGuardAdditionalDocuments(verified)[0]?.status, 'verified');
    assert.notEqual(getAdditionalDocumentsSummary(verified), 'No additional documents added — all optional');
  });

  it('marks an expired COI as replaceable rather than blocking', () => {
    const expired = newGuard({
      insurancePolicy: coiPolicy({ expiryDate: '2020-01-01', status: 'verified' }),
    });
    const [coi] = getGuardAdditionalDocuments(expired);
    assert.equal(coi?.status, 'expired');
    assert.equal(coi?.tone, 'warning');
  });

  it('keeps additional insurance and licenses as optional slots', () => {
    const guard = newGuard();
    const kinds = getGuardAdditionalDocuments(guard).map((item) => item.kind);
    assert.deepEqual(kinds, ['coi', 'additional-insurance', 'license-or-certification']);
  });
});

describe('assignment-specific document requirements', () => {
  it('flags a client-required COI only for that assignment', () => {
    const withoutCoi = newGuard();
    const check = checkAssignmentDocumentRequirements(withoutCoi, ['coi']);
    assert.equal(check.met, false);
    assert.match(check.checks[0]?.label ?? '', /required for this assignment/);

    const withCoi = newGuard({ insurancePolicy: coiPolicy() });
    assert.equal(checkAssignmentDocumentRequirements(withCoi, ['coi']).met, true);
  });

  it('passes when the assignment has no document requirements', () => {
    assert.equal(checkAssignmentDocumentRequirements(newGuard(), []).met, true);
  });
});
