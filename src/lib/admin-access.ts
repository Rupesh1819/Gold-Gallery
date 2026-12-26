export function isAuthorizedAdminEmail(email: string | null | undefined): boolean {
  const normalizedEmail = email?.trim().toLowerCase();
  const configuredAdminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();
  return !!normalizedEmail && !!configuredAdminEmail && normalizedEmail === configuredAdminEmail;
}
