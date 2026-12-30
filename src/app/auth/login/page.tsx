"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { AuthForm } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { signIn, signInWithGoogle } from "@/lib/auth";

const schema = z.object({
  email: z.email("Enter your email address"),
  password: z.string().min(1, "Enter your password")
});

export default function LoginPage() {
  const router = useRouter();

  return (
    <>
      <AuthForm
        title="Welcome back"
        schema={schema}
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" }
        ]}
        submitLabel="Login"
        onSubmit={async ({ email, password }) => {
          await signIn(email, password);
          router.push("/dashboard");
        }}
      >
        {(run, busy) => (
          <Button
            className="w-full"
            variant="outline"
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await signInWithGoogle();
                router.push("/dashboard");
              })
            }
          >
            Continue with Google
          </Button>
        )}
      </AuthForm>
      <div className="mx-auto mt-4 w-full max-w-md text-sm text-white/80">
        <Link href="/auth/forgot-password">Forgot password?</Link> | <Link href="/auth/register">Create account</Link>
      </div>
    </>
  );
}
