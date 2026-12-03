import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SecurityGuard } from '../types';
import { listGuardContractorComplianceGaps } from './workforceCompliance.ts';

function guard(overrides: Partial<SecurityGuard> = {}): SecurityGuard {
  return {
    id: 'g1',
    name: 'Test Guard',
    email: 'guard@test.com',
    userStatus: 'active',
    backgroundChecked: true,
    certifications: [],
    ...overrides,
  } as SecurityGuard;
}

describe('guard contractor compliance gaps', () => {
  it('does not flag a missing COI as a compliance gap', () => {
    const gaps = listGuardContractorComplianceGaps(guard());
    assert.equal(gaps.includes('coi' as never), false);
    assert.deepEqual(gaps, ['government_id', 'guard_card']);
  });

  it('still flags missing government ID, guard card, background check, and inactive status', () => {
    const gaps = listGuardContractorComplianceGaps(
      guard({ userStatus: 'approved', backgroundChecked: false })
    );
    assert.deepEqual(gaps, [
      'government_id',
      'guard_card',
      'background_check',
      'active_status',
    ]);
  });
});
