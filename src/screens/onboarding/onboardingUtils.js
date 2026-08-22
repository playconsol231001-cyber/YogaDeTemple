export function getNextOnboardingStep(profile) {
  const details = profile?.user_details || {};
  if (!details.gender) return 'gender';
  if (details.age === undefined || details.age === null || details.age === '') return 'age';
  if (!details.height) return 'height';
  if (!details.weight) return 'weight';
  return null;
}

export const ONBOARDING_STEPS = ['gender', 'age', 'height', 'weight'];

export function getOnboardingStepNumber(step) {
  const index = ONBOARDING_STEPS.indexOf(step);
  return index >= 0 ? index + 1 : 1;
}
