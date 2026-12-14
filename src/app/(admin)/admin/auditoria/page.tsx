import type { Metadata } from "next";
import { Audit } from "@/components/admin/Audit";

export const metadata: Metadata = { title: "Auditoria" };

export default function Page() {
  return <Audit />;
}
