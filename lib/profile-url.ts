export function getProfilePath(registrationId: string) {
  return `/profile/${encodeURIComponent(registrationId)}`;
}
