"use client";

import { useState } from "react";
import { z } from "zod";
import { AuthForm } from "@/components/auth-form";
import { sendReset } from "@/lib/auth";

const schema = z.object({ email: z.email("Enter your email address") });

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");

  if (sentTo) {
    return (
      <div className="glass mx-auto max-w-md rounded-2xl p-5">
        <h1 className="text-3xl font-semibold">Check your email</h1>
        <p className="mt-2 text-white/70">If {sentTo} has an account, a reset link is on its way.</p>
      </div>
    );
  }

  return (
    <AuthForm
      title="Reset password"
      schema={schema}
      fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
      submitLabel="Send reset link"
      onSubmit={async ({ email }) => {
        await sendReset(email);
        setSentTo(email);
      }}
    />
  );
}
