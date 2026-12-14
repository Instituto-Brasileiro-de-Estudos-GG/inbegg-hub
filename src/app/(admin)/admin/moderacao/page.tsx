import type { Metadata } from "next";
import { Moderation } from "@/components/admin/Moderation";

export const metadata: Metadata = { title: "Moderação" };

export default function Page() {
  return <Moderation />;
}
