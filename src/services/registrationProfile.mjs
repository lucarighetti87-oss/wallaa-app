export function registrationProfileComplete(profile) {
  return ['firstName','lastName','email','phone'].every(key => Boolean(profile?.[key]?.trim())) && profile.adultConfirmed === true;
}
