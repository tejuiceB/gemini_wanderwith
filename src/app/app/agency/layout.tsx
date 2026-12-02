import { RoleGuard } from "@/lib/auth/RoleGuard";

/**
 * All /app/agency/* routes require an agency profile.
 * Flutter parity: main_screen.dart gates agency surfaces on role == 'agency'.
 */
export default function AgencyLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard role="agency">{children}</RoleGuard>;
}
