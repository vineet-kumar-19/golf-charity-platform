import { Resend } from "resend";

import { env } from "@/lib/env";
import type { EmailProvider } from "@/lib/types";

let resendClient: Resend | null = null;

function getResendClient() {
  if (!env.resendApiKey) {
    throw new Error("RESEND_API_KEY is missing.");
  }

  if (!resendClient) {
    resendClient = new Resend(env.resendApiKey);
  }

  return resendClient;
}

export function createResendEmailProvider(): EmailProvider {
  return {
    async send(message) {
      if (!env.resendFromEmail) {
        throw new Error("RESEND_FROM_EMAIL is missing.");
      }

      const resend = getResendClient();
      const result = await resend.emails.send({
        from: env.resendFromEmail,
        to: [message.to],
        subject: message.subject,
        html: message.html,
      });

      return {
        id: result.data?.id ?? `resend-${Date.now()}`,
        delivered: Boolean(result.data?.id),
      };
    },
  };
}
