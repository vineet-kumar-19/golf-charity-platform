"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        startTransition(async () => {
          setIsPending(true);

          try {
            const supabase = createSupabaseBrowserClient();
            const { error } = await supabase.auth.signInWithPassword({
              email: String(formData.get("email") ?? ""),
              password: String(formData.get("password") ?? ""),
            });

            if (error) {
              throw error;
            }

            toast.success("Welcome back.");
            router.push("/dashboard");
            router.refresh();
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Unable to sign in.",
            );
          } finally {
            setIsPending(false);
          }
        });
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" placeholder="you@example.com" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" name="password" type="password" required />
          <FieldDescription>
            Use the seeded credentials from the README after you create your Supabase project.
          </FieldDescription>
        </Field>
      </FieldGroup>

      <Button type="submit" className="h-11 w-full rounded-full" disabled={isPending}>
        {isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
