import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { SecurityGuard, SecurityRequest } from '../types';
import {
  guardMeetsRateRequirement,
  shouldSkipStaffGuardReview,
} from './guardMarketplace.ts';
import { isUserSubmittedPendingInsurance } from './guardInsurance.ts';

const baseGuard = {
  id: 'g1',
  trusted: false,
  verified: true,
  userStatus: 'active',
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
    carrier: 'Test Carrier',
    policyNumber: 'POL-1',
    expiryDate: '2099-12-31',
    status: 'verified',
    documentUrl: 'doc',
  },
  certifications: [
    {
      id: 'c1',
      catalogId: 'bsis-guard-card',
      name: 'BSIS Guard Card',
      issuer: 'BSIS',
      number: 'GC-1',
      state: 'CA',
      expiryDate: '2099-12-31',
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

const stripeJob = {
  clientPaymentMethod: 'stripe',
  clientCashPaymentRequested: false,
} as SecurityRequest;

describe('shouldSkipStaffGuardReview', () => {
  it('skips staff review for verified active guards on card jobs', () => {
    assert.equal(
      shouldSkipStaffGuardReview(baseGuard, stripeJob, { verifiedSelfServeEnabled: true }),
      true
    );
  });

  it('does not require a COI to skip staff review', () => {
    const guardWithoutCoi = { ...baseGuard, insurancePolicy: undefined };
    assert.equal(
      shouldSkipStaffGuardReview(guardWithoutCoi, stripeJob, { verifiedSelfServeEnabled: true }),
      true
    );
  });

  it('still blocks self-serve when the account is not active', () => {
    assert.equal(
      shouldSkipStaffGuardReview(
        { ...baseGuard, userStatus: 'approved' },
        stripeJob,
        { verifiedSelfServeEnabled: true }
      ),
      false
    );
  });

  it('does not special-case legacy cash payment flags', () => {
    assert.equal(
      shouldSkipStaffGuardReview(baseGuard, {
        ...stripeJob,
        clientCashPaymentRequested: true,
      }, { verifiedSelfServeEnabled: true }),
      true
    );
  });
});



describe('pending COI approvals', () => {
  it('includes guard-submitted pending COI in the review queue', () => {
    const guard = {
      ...baseGuard,
      userStatus: 'approved' as const,
      insurancePolicy: {
        ...baseGuard.insurancePolicy!,
        status: 'pending' as const,
      },
    };
    assert.equal(isUserSubmittedPendingInsurance(guard), true);
  });

  it('excludes verified COI from the review queue', () => {
    assert.equal(isUserSubmittedPendingInsurance(baseGuard), false);
  });
});

describe('guardMeetsRateRequirement', () => {
  it('blocks jobs below the guard minimum rate', () => {
    assert.equal(guardMeetsRateRequirement({ hourlyRateRequirement: 30 }, 25), false);
    assert.equal(guardMeetsRateRequirement({ hourlyRateRequirement: 30 }, 30), true);
  });
});
