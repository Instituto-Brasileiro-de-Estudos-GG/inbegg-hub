import type { Metadata } from "next";
import { Stage3 } from "@/components/admin/Stage3";

export const metadata: Metadata = { title: "Privacidade (LGPD)" };

export default function Page() {
  return <Stage3 />;
}
