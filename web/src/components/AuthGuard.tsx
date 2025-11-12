"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    // Allow access to login page
    if (pathname === "/login") {
      // If already authenticated, redirect to home
      if (isAuthenticated) {
        router.push("/");
      }
      return;
    }

    // For all other pages, require authentication
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, pathname, router]);

  // Show loading or nothing while checking auth
  if (pathname !== "/login" && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
}
