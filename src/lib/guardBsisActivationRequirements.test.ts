import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  GUARD_ACTIVATION_REQUIREMENT_COUNT,
  GUARD_ACTIVATION_REQUIREMENTS,
  GUARD_ADDITIONAL_DOCUMENTS,
  getContinuingEducationPackageCourses,
  getGuardAdditionalDocuments,
} from './guardBsisActivationRequirements.ts';

describe('guardBsisActivationRequirements', () => {
  it('lists four activation requirements', () => {
    assert.equal(GUARD_ACTIVATION_REQUIREMENT_COUNT, 4);
    assert.equal(GUARD_ACTIVATION_REQUIREMENTS.length, 4);
  });

  it('does not require a COI to activate', () => {
    assert.equal(
      GUARD_ACTIVATION_REQUIREMENTS.some((requirement) => requirement.key === 'coi'),
      false
    );
    assert.equal(GUARD_ADDITIONAL_DOCUMENTS.some((doc) => doc.key === 'coi'), true);
  });

  it('keeps COI and extra documents in the optional Additional documents list', () => {
    const keys = getGuardAdditionalDocuments().map((doc) => doc.key);
    assert.deepEqual(keys, ['coi', 'additional-insurance', 'license-or-certification']);
  });

  it('lists nine CE package courses', () => {
    assert.equal(getContinuingEducationPackageCourses().length, 9);
  });
});
