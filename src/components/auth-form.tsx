"use client";

import { useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { explain } from "@/lib/auth";

interface Field<T> {
  name: Path<T & FieldValues>;
  label: string;
  type?: string;
  autoComplete: string;
}

interface AuthFormProps<T extends FieldValues> {
  title: string;
  schema: z.ZodType<T, T>;
  fields: Field<T>[];
  submitLabel: string;
  onSubmit: (values: T) => Promise<void>;
  children?: (run: (action: () => Promise<void>) => void, busy: boolean) => React.ReactNode;
}

export function AuthForm<T extends FieldValues>({ title, schema, fields, submitLabel, onSubmit, children }: AuthFormProps<T>) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useForm<T>({
    resolver: zodResolver(schema) as unknown as Resolver<T>,
    defaultValues: Object.fromEntries(fields.map((field) => [field.name, ""])) as DefaultValues<T>
  });

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(explain(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => run(() => onSubmit(values as T)))}
        className="glass space-y-3 rounded-2xl p-5"
      >
        {fields.map((field) => {
          const problem = form.formState.errors[field.name]?.message;
          return (
            <div key={field.name} className="space-y-1">
              <label htmlFor={field.name} className="text-sm">
                {field.label}
              </label>
              <Input
                id={field.name}
                type={field.type ?? "text"}
                autoComplete={field.autoComplete}
                aria-invalid={Boolean(problem)}
                {...form.register(field.name as unknown as Path<T>)}
              />
              {problem ? <p className="text-sm text-red-400">{String(problem)}</p> : null}
            </div>
          );
        })}
        {error ? (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        ) : null}
        <Button className="w-full" type="submit" disabled={busy}>
          {submitLabel}
        </Button>
        {children?.(run, busy)}
      </form>
    </div>
  );
}
