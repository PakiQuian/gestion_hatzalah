"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;

    // Allow access to login page
    if (pathname === "/login") {
      // If already authenticated, redirect to home
      if (isAuthenticated && accessToken) {
        router.push("/");
      }
      return;
    }

    // For all other pages, require authentication
    // Check both isAuthenticated flag and accessToken to be safe
    if (!isAuthenticated || !accessToken) {
      router.push("/login");
    }
  }, [isAuthenticated, accessToken, pathname, router, hasHydrated]);

  // Show loading while checking auth or waiting for hydration
  if (!hasHydrated || (pathname !== "/login" && (!isAuthenticated || !accessToken))) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
}
