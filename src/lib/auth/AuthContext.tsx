"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { AuthUser } from "./cognito";
import type { UserProfile } from "../api/client";

interface AuthState {
  user: AuthUser | null;
  profile: UserProfile | null;
  /** True when the user is authenticated but has no backend profile row yet. */
  profileMissing: boolean;
  loading: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthState {
  refreshSession: () => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAgency: boolean;
}

const demoUser: AuthUser = {
  userId: "local-traveler",
  email: "traveler@wanderwith.local",
  accessToken: "",
  idToken: "",
  refreshToken: "",
};

const demoProfile: UserProfile = {
  uid: demoUser.userId,
  username: "traveler",
  displayName: "Guest Traveler",
  role: "traveler",
  interests: ["culture", "food", "nature"],
  isPrivate: false,
  followersCount: 0,
  followingCount: 0,
  tripsCount: 0,
  onboardingCompleted: true,
};

const demoState: AuthState = {
  user: demoUser,
  profile: demoProfile,
  profileMissing: false,
  loading: false,
  error: null,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const refreshSession = useCallback(async () => {}, []);
  const logout = useCallback(() => {
    router.push("/app");
  }, [router]);

  const value: AuthContextValue = {
    ...demoState,
    refreshSession,
    logout,
    isAuthenticated: true,
    isAgency: false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
