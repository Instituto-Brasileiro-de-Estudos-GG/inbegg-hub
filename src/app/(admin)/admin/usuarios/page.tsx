import type { Metadata } from "next";
import { Users } from "@/components/admin/Users";

export const metadata: Metadata = { title: "Usuários e papéis" };

export default function Page() {
  return <Users />;
}
