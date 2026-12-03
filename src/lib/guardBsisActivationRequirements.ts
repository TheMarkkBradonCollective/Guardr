import { getCertCatalogEntry } from './certCatalog';
import {
  PTA_UOF_UPLOAD_GUIDANCE,
  THIRTY_TWO_HOUR_COURSE_IDS,
} from './guardQualification';

/** Official California BSIS guard training regulation page. */
export const BSIS_OFFICIAL_TRAINING_URL = 'https://www.bsis.ca.gov/industries/g_train.shtml';

export const GUARD_ACTIVATION_REQUIREMENT_COUNT = 4;

export interface GuardActivationRequirement {
  key: string;
  label: string;
  detail: string;
}

/** The four credentials Guardr verifies before a guard account activates. COI is an optional document. */
export const GUARD_ACTIVATION_REQUIREMENTS: GuardActivationRequirement[] = [
  {
    key: 'gov-id',
    label: 'Government ID',
    detail: 'Front, back, selfie, state, number, and expiration — staff verify before you can work.',
  },
  {
    key: 'guard-card',
    label: 'BSIS Guard Card',
    detail: 'California guard registration card — document photo on file, staff-verified.',
  },
  {
    key: 'mandatory-training',
    label: 'Mandatory training (PTA / UOF)',
    detail: `Initial 8-hour BSIS training: Power to Arrest (3 hr) and Appropriate Use of Force (5 hr). ${PTA_UOF_UPLOAD_GUIDANCE}`,
  },
  {
    key: 'ce',
    label: 'Continued Education (32-hour BSIS CE package)',
    detail:
      'All 9 course certificates from your school’s 32-hour first-year package — after PTA/UOF. Turn certificates in to your employer; BSIS does not collect them.',
  },
];

/**
 * Optional documents a guard may add from the profile's Additional documents section.
 * None of these block registration, profile completion, or marketplace participation.
 */
export const GUARD_ADDITIONAL_DOCUMENT_KEYS = [
  'coi',
  'additional-insurance',
  'license-or-certification',
] as const;

export type GuardAdditionalDocumentKey = (typeof GUARD_ADDITIONAL_DOCUMENT_KEYS)[number];

export interface GuardAdditionalDocumentRequirement {
  key: GuardAdditionalDocumentKey;
  label: string;
  detail: string;
}

export const GUARD_ADDITIONAL_DOCUMENTS: GuardAdditionalDocumentRequirement[] = [
  {
    key: 'coi',
    label: 'Certificate of Insurance (COI)',
    detail:
      'Optional general liability certificate — upload whenever you carry a policy, replace an expired one, or staff requests an update. Not required to sign up, complete your profile, or work Guardr jobs.',
  },
  {
    key: 'additional-insurance',
    label: 'Additional insurance documents',
    detail:
      'Vehicle/auto insurance, professional liability (E&O), or other coverage you want clients to see. Optional.',
  },
  {
    key: 'license-or-certification',
    label: 'Licenses and certifications',
    detail:
      'BSIS permits, firearms permits, and other licenses beyond the required activation credentials. Optional extras.',
  },
];

export function getGuardAdditionalDocuments(): GuardAdditionalDocumentRequirement[] {
  return [...GUARD_ADDITIONAL_DOCUMENTS];
}

export const ADDITIONAL_DOCUMENTS_SECTION_TITLE = 'Additional documents';

export const ADDITIONAL_DOCUMENTS_SECTION_BODY =
  'Optional proof you can add to your profile now or later — a Certificate of Insurance (COI), extra insurance coverage, and licenses or certifications. Guardr never blocks your account for a missing optional document. A COI you upload is your own policy with your own carrier: Signature Security Specialist, LLC does not insure independent guards or vendors, and adding a COI never places you on its policy.';

export interface CePackageCourse {
  catalogId: string;
  name: string;
  hoursLabel: string;
}

/** Nine courses in the Guardr Continued Education (32-hour) activation package. */
export function getContinuingEducationPackageCourses(): CePackageCourse[] {
  return THIRTY_TWO_HOUR_COURSE_IDS.map((catalogId) => {
    const entry = getCertCatalogEntry(catalogId);
    const name = entry?.name ?? catalogId;
    const hoursMatch = name.match(/\((\d+)\s*hr\)/i);
    return {
      catalogId,
      name: name.replace(/\s*\(\d+\s*hr\)/i, '').trim(),
      hoursLabel: hoursMatch ? `${hoursMatch[1]} hr` : '',
    };
  });
}

export const BSIS_TERMINOLOGY_NOTE =
  'On the official BSIS site, “Mandatory Courses” and “Elective Courses” are the skills block schools package into a 32-hour first-year course. BSIS labels the annual 8-hour renewal as “Continuing Education.” On Guardr, Continued Education means that full 32-hour first-year package — the annual 8-hour refresher is separate and not required to activate.';

export const BSIS_EMPLOYER_CERT_NOTE =
  'Course completion certificates are kept by your employer on file — not submitted to BSIS. Upload each certificate here so Guardr staff can verify marketplace eligibility.';

/** Why Guardr collects four required activation credentials before marketplace access. */
export const MARKETPLACE_ELIGIBILITY_WHY_TITLE = 'Why Guardr asks for all of this';

export const MARKETPLACE_ELIGIBILITY_WHY_BODY =
  'Clients hire independent security professionals through Guardr — not a traditional employer. That means you are responsible for your own compliance and training records. We verify each item before activation so clients know every guard on the marketplace meets California BSIS requirements. Insurance coverage is between you and your carrier — Guardr does not require it to activate, though clients often ask to see it.';

export const MARKETPLACE_ELIGIBILITY_WHY_POINTS: { title: string; detail: string }[] = [
  {
    title: 'Government ID',
    detail:
      'Confirms who you are before anyone can work under your profile. Staff match your ID to your guard card and training certificates.',
  },
  {
    title: 'BSIS Guard Card',
    detail:
      'California law requires every security guard to hold an active BSIS guard registration card before working.',
  },
  {
    title: 'Mandatory training (PTA / UOF)',
    detail:
      'BSIS requires every new guard to complete 8 hours of initial training — Power to Arrest and Appropriate Use of Force — before their first assignment.',
  },
  {
    title: 'Continued Education (32-hour package)',
    detail:
      'The full first-year skills package (9 courses, 32 hours) is required before a guard can work independently in California.',
  },
];

/** Maps activation requirement keys to checklist link resolution steps. */
export const REQUIREMENT_KEY_TO_ACTIVATION_LINK_KEY: Record<string, string> = {
  'gov-id': 'govId',
  coi: 'coi',
  'guard-card': 'guardCard',
  'mandatory-training': 'ptaUof',
  ce: 'continuedEducation',
};
