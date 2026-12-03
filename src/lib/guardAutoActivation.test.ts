import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { SecurityGuard } from '../types';
import {
  buildAutoGuardActivationPatch,
  guardAutoActivated,
  guardReadyForAutoActivation,
  withAutoGuardActivation,
} from './guardAutoActivation.ts';

function fullyVerifiedApprovedGuard(): SecurityGuard {
  return {
    id: 'g1',
    name: 'Test Guard',
    email: 'guard@test.com',
    userStatus: 'approved',
    verified: false,
    idVerificationStatus: 'verified',
    idState: 'CA',
    idNumber: 'ID123',
    idExpiryDate: '2099-12-31',
    idFrontUrl: 'front',
    idBackUrl: 'back',
    idSelfieUrl: 'selfie',
    insurancePolicy: {
      id: 'ins-1',
      guardId: 'g1',
      carrier: 'Carrier',
      policyNumber: 'POL-1',
      expiryDate: '2099-12-31',
      documentUrl: 'doc',
      status: 'verified',
    },
    certifications: [
      {
        id: 'c1',
        catalogId: 'bsis-guard-card',
        name: 'BSIS Guard Card',
        issuer: 'BSIS',
        number: 'GC-1',
        state: 'CA',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'card',
        category: 'guard-card',
      },
      {
        id: 'c-pta',
        catalogId: 'bsis-power-to-arrest',
        name: 'Power to Arrest',
        issuer: 'BSIS',
        number: 'PTA-1',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'pta',
        category: 'bsis-training',
      },
      {
        id: 'c-uof',
        catalogId: 'bsis-appropriate-use-of-force',
        name: 'Appropriate Use of Force',
        issuer: 'BSIS',
        number: 'UOF-1',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'uof',
        category: 'bsis-training',
      },
      {
        id: 'c-pr',
        catalogId: 'bsis-public-relations',
        name: 'Public Relations',
        issuer: 'BSIS',
        number: 'PR-1',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'pr',
        category: 'bsis-training',
      },
      {
        id: 'c-obs',
        catalogId: 'bsis-observation-documentation',
        name: 'Observation and Documentation',
        issuer: 'BSIS',
        number: 'OBS-1',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'obs',
        category: 'bsis-training',
      },
      {
        id: 'c-comm',
        catalogId: 'bsis-communication',
        name: 'Communication',
        issuer: 'BSIS',
        number: 'COMM-1',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'comm',
        category: 'bsis-training',
      },
      {
        id: 'c-legal',
        catalogId: 'bsis-liability-legal',
        name: 'Liability / Legal Aspects',
        issuer: 'BSIS',
        number: 'LEG-1',
        issueDate: '2024-01-01',
        status: 'verified',
        imageUrl: 'legal',
        category: 'bsis-training',
      },
    ],
  } as SecurityGuard;
}

describe('guard auto activation', () => {
  it('does not auto-activate pending guards even when credentials are verified', () => {
    const guard = fullyVerifiedApprovedGuard();
    guard.userStatus = 'pending';
    assert.equal(guardReadyForAutoActivation(guard), false);
    assert.equal(buildAutoGuardActivationPatch(guard), null);
  });

  it('does not auto-activate approved guards missing verified credentials', () => {
    const guard = fullyVerifiedApprovedGuard();
    guard.certifications = guard.certifications.filter(
      (cert) => cert.catalogId !== 'bsis-public-relations'
    );
    assert.equal(guardReadyForAutoActivation(guard), false);
  });

  it('auto-activates approved guards once all four required credentials are verified', () => {
    const guard = fullyVerifiedApprovedGuard();
    const activated = withAutoGuardActivation(guard);
    assert.equal(activated.userStatus, 'active');
    assert.equal(activated.verified, true);
    assert.equal(guardAutoActivated(guard, activated), true);
  });

  it('leaves already-active guards unchanged', () => {
    const guard = fullyVerifiedApprovedGuard();
    guard.userStatus = 'active';
    guard.verified = true;
    const next = withAutoGuardActivation(guard);
    assert.equal(next.userStatus, 'active');
    assert.equal(guardAutoActivated(guard, next), false);
  });
});
