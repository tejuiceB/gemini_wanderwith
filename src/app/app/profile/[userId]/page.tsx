"use client";

import { useParams } from "next/navigation";
import { ProfileView } from "@/components/app/ProfileView";

/**
 * Another user's profile.
 * The same role-aware view renders it; visibility is decided by
 * `profileVisibility()` plus the backend's own scoping.
 */
export default function OtherProfilePage() {
  const params = useParams();
  const userId = params?.userId as string;
  return <ProfileView userId={userId} />;
}
