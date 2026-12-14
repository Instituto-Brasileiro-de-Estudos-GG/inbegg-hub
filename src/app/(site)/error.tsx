"use client";

import { ServerError } from "@/components/site/ServerError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ServerError error={error} reset={reset} />;
}
