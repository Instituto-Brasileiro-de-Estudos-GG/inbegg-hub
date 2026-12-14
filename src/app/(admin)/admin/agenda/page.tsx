import type { Metadata } from "next";
import { Agenda } from "@/components/admin/Agenda";

export const metadata: Metadata = { title: "Agenda e salas" };

export default function Page() {
  return <Agenda />;
}
