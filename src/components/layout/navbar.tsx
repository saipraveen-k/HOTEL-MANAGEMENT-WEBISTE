"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { signOutUser, watchUser } from "@/lib/auth";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => watchUser((user) => setSignedIn(Boolean(user))), []);

  const signOut = async () => {
    await signOutUser();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/30 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-semibold text-white">
          StayEase
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-white/80 md:flex">
          <Link href="/rooms">Rooms</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/admin">Admin</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="default" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </Button>
          {signedIn ? (
            <Button onClick={signOut}>Sign out</Button>
          ) : (
            <Button asChild>
              <Link href="/auth/login">Login</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
