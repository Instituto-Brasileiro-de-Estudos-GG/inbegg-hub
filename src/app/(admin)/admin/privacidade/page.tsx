import type { Metadata } from "next";
import { Privacy } from "@/components/admin/Privacy";

export const metadata: Metadata = { title: "Privacidade (LGPD)" };

export default function Page() {
  return <Privacy />;
}
