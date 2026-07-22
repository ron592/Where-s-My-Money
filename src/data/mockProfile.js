/** Mock user profile — Dana (persona 1 / section 22). Illustrative only. */
export const mockProfile = {
  id: 'demo-dana',
  displayName: 'דנה',
  taxYearActive: 2026,
  businessType: 'murshe', // עוסק מורשה
  creditPoints: 2.75,
  maritalStatus: 'single',
  defaultScenario: 'expected',
  rulePackVersion: '1.0.0',
  onboardingComplete: true,
  // Annual income-tax deductions for the self-employed (illustrative defaults).
  deductions: { trainingFundAnnual: 0, niPaidAnnual: 0 },
  privacy: {
    localOnly: true,
    cloudBackup: false,
    biometricLock: false,
  },
  ui: {
    dashboardVariant: '1a', // '1a' classic | '1b' one-number | '1c' timeline
  },
};

/** A blank profile for the onboarding flow / first-run empty state. */
export const emptyProfile = {
  id: null,
  displayName: '',
  taxYearActive: new Date().getFullYear(),
  businessType: 'murshe',
  creditPoints: 2.25,
  maritalStatus: 'single',
  defaultScenario: 'expected',
  rulePackVersion: '1.0.0',
  onboardingComplete: false,
  deductions: { trainingFundAnnual: 0, niPaidAnnual: 0 },
  privacy: { localOnly: true, cloudBackup: false, biometricLock: false },
  ui: { dashboardVariant: '1a' },
};
