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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Charity, SubscriptionPlan } from "@/lib/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface SignupFormProps {
  charities: Charity[];
  plans: SubscriptionPlan[];
  initialCharityId?: string;
}

export function SignupForm({
  charities,
  plans,
  initialCharityId,
}: SignupFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [charityId, setCharityId] = useState(initialCharityId ?? charities[0]?.id ?? "");
  const [planInterval, setPlanInterval] = useState(plans[0]?.interval ?? "monthly");

  const handleCharityChange = (value: string | null) => {
    if (value) {
      setCharityId(value);
    }
  };

  const handlePlanChange = (value: "monthly" | "yearly" | null) => {
    if (value) {
      setPlanInterval(value);
    }
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set("charityId", charityId);
        formData.set("planInterval", planInterval);

        startTransition(async () => {
          setIsPending(true);

          try {
            const payload = Object.fromEntries(formData.entries());
            const response = await fetch("/api/auth/register", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            });
            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error ?? "Unable to create account.");
            }

            const supabase = createSupabaseBrowserClient();
            const { error } = await supabase.auth.signInWithPassword({
              email: String(payload.email),
              password: String(payload.password),
            });

            if (error) {
              throw error;
            }

            toast.success("Account created.");

            if (result.checkoutUrl) {
              window.location.href = result.checkoutUrl;
              return;
            }

            router.push("/dashboard");
            router.refresh();
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Unable to create account.",
            );
          } finally {
            setIsPending(false);
          }
        });
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input id="fullName" name="fullName" placeholder="Jordan Kim" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" placeholder="you@example.com" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" name="password" type="password" minLength={8} required />
        </Field>
        <Field>
          <FieldLabel>Charity</FieldLabel>
          <Select name="charityId" value={charityId} onValueChange={handleCharityChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a charity" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {charities.map((charity) => (
                  <SelectItem key={charity.id} value={charity.id}>
                    {charity.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Plan</FieldLabel>
          <Select name="planInterval" value={planInterval} onValueChange={handlePlanChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a plan" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.interval}>
                    {plan.name} · {plan.currency} {plan.amount}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="contributionPercentage">Contribution percentage</FieldLabel>
          <Input
            id="contributionPercentage"
            name="contributionPercentage"
            type="number"
            min={10}
            max={100}
            defaultValue={14}
            required
          />
          <FieldDescription>At least 10% of the subscription goes to your chosen charity.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="extraContributionPercentage">Extra contribution percentage</FieldLabel>
          <Input
            id="extraContributionPercentage"
            name="extraContributionPercentage"
            type="number"
            min={0}
            max={90}
            defaultValue={0}
          />
          <FieldDescription>Optional top-up for members who want to give more.</FieldDescription>
        </Field>
      </FieldGroup>

      <Button type="submit" className="h-11 w-full rounded-full" disabled={isPending}>
        {isPending ? "Creating account..." : "Create account and continue"}
      </Button>
    </form>
  );
}
