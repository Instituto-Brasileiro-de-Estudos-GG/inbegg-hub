import type { Metadata } from "next";
import { Stage3 } from "@/components/admin/Stage3";

export const metadata: Metadata = { title: "Usuários e papéis" };

export default function Page() {
  return <Stage3 />;
}
