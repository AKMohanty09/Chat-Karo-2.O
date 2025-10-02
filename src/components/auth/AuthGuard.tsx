"use client";

import { useUser } from "@/firebase";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { ChatKaroLogo } from "@/components/icons/ChatKaroLogo";

const publicRoutes = ["/login", "/signup"];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      const isPublicRoute = publicRoutes.includes(pathname);
      if (!user && !isPublicRoute) {
        router.push("/login");
      }
      if (user && isPublicRoute) {
        router.push("/");
      }
    }
  }, [user, loading, router, pathname]);

  useEffect(() => {
    const handleContextmenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    document.addEventListener("contextmenu", handleContextmenu);
    return () => {
      document.removeEventListener("contextmenu", handleContextmenu);
    };
  }, []);

  if (loading) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center space-y-4">
                <div className="animate-pulse opacity-80">
                    <ChatKaroLogo className="h-16 w-16 text-primary" />
                </div>
                <p className="animate-pulse font-semibold text-muted-foreground">
                    Loading Chat Karo...
                </p>
            </div>
        </div>
    );
  }

  // Prevent rendering children on public routes while user is defined to avoid flashes of content
  if (user && publicRoutes.includes(pathname)) {
    return null;
  }
  
  // Prevent rendering children on private routes while user is not defined
  if (!user && !publicRoutes.includes(pathname)) {
    return null;
  }

  return <>{children}</>;
}
