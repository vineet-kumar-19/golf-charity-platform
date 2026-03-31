import { isResendConfigured } from "@/lib/env";
import type { EmailMessage, EmailProvider } from "@/lib/types";

import { createResendEmailProvider } from "@/lib/email/resend";

function createLogEmailProvider(): EmailProvider {
  return {
    async send(message: EmailMessage) {
      console.info("Email fallback provider", message);

      return {
        id: `log-${Date.now()}`,
        delivered: false,
      };
    },
  };
}

export function getEmailProvider() {
  if (isResendConfigured) {
    return createResendEmailProvider();
  }

  return createLogEmailProvider();
}
