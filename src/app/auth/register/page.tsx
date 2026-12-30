"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import { AuthForm } from "@/components/auth-form";
import { register } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name"),
  email: z.email("Enter your email address"),
  password: z.string().min(8, "Use at least 8 characters")
});

export default function RegisterPage() {
  const router = useRouter();

  return (
    <AuthForm
      title="Create account"
      schema={schema}
      fields={[
        { name: "name", label: "Name", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password" }
      ]}
      submitLabel="Create account"
      onSubmit={async ({ name, email, password }) => {
        await register(name, email, password);
        router.push("/dashboard");
      }}
    />
  );
}
