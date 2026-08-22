export const TOTAL_STEPS = 5;

export const MEDICAL_CONDITIONS = [
  {key: 'joint_muscle_bone_injuries', label: 'Joint, muscle, or bone injuries'},
  {key: 'recent_surgery', label: 'Recent surgery (last 6 months)'},
  {key: 'dizziness_or_fainting', label: 'Dizziness or fainting'},
  {key: 'high_low_blood_pressure', label: 'High or low blood pressure'},
  {key: 'heart_conditions', label: 'Heart conditions'},
  {key: 'glaucoma_eye_issues', label: 'Glaucoma or eye issues'},
  {key: 'vertigo_balance_issues', label: 'Vertigo or balance issues'},
  {key: 'respiratory_issues', label: 'Respiratory issues (Asthma, COPD)'},
  {key: 'pregnancy_post_natal', label: 'Pregnancy or post-natal (last 6 months)'},
  {key: 'back_neck_pain', label: 'Back or neck pain or injury'},
];

export const WAIVER_TEXT = {
  title: 'Assumption of Risk & Release of Liability',
  paragraphs: [
    'I understand that yoga and related activities involve physical exertion and may carry inherent risks including muscle strain, injury, or other health complications. I voluntarily assume all such risks.',
    'I release Yoga De Temple, its instructors, and staff from any liability for injury or damages arising from my participation, except where prohibited by law. I confirm I am physically able to participate or have consulted a physician.',
  ],
};

export function isTruthy(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

export function buildInitialForm(session, health = {}) {
  const contact = session?.profile?.emergency_contacts?.[0] || {};
  const profile = session?.profile || {};
  return {
    full_name: profile.name || '',
    email: profile.email || '',
    phone_number: profile.mobile || '',
    date_of_birth: health.date_of_birth?.slice(0, 10) || '',
    emergency_contact_name: health.emergency_contact_name || contact.name || '',
    emergency_contact_number: health.emergency_contact_number || contact.phone_number || '',
    other_conditions: health.other_conditions || health.other_condition || '',
    current_medications: health.current_medications || '',
    signature_name: health.signature_name || profile.name || '',
    parent_guardian_signature: health.parent_guardian_signature || '',
    waiver_agreed: isTruthy(health.waiver_agreed),
    conditions: Object.fromEntries(MEDICAL_CONDITIONS.map(({key}) => [key, isTruthy(health[key])])),
  };
}

export function formToPayload(form) {
  const conditionPayload = Object.fromEntries(
    MEDICAL_CONDITIONS.map(({key}) => [key, Boolean(form.conditions?.[key])]),
  );

  return {
    date_of_birth: form.date_of_birth,
    emergency_contact_name: form.emergency_contact_name,
    emergency_contact_number: form.emergency_contact_number,
    other_conditions: form.other_conditions || '',
    current_medications: form.current_medications || '',
    signature_name: form.signature_name,
    parent_guardian_signature: form.parent_guardian_signature || null,
    waiver_agreed: Boolean(form.waiver_agreed),
    has_medical_conditions:
      Object.values(form.conditions || {}).some(Boolean) || Boolean(String(form.other_conditions || '').trim()),
    ...conditionPayload,
  };
}
