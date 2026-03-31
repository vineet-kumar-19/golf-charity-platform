import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ConfigBannerProps {
  title: string;
  description: string;
}

export function ConfigBanner({ title, description }: ConfigBannerProps) {
  return (
    <Alert className="border-amber-300/70 bg-amber-50 text-amber-950">
      <AlertCircle />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  );
}
