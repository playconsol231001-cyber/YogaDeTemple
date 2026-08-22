export function mergeProfile(existing, incoming) {
  if (!incoming) return existing || {};
  const details = incoming.user_details || incoming.details;
  return {
    ...(existing || {}),
    ...incoming,
    user_details: details
      ? {...(existing?.user_details || {}), ...details}
      : incoming.user_details || existing?.user_details,
  };
}

export function isHealthIntakeDone(profile) {
  const form = profile?.health_intake_form;
  if (!form) return false;
  return Boolean(form.is_completed);
}
