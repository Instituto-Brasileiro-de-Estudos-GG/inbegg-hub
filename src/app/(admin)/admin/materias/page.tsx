import type { Metadata } from "next";
import { Articles } from "@/components/admin/Articles";

export const metadata: Metadata = { title: "Matérias" };

export default function Page() {
  return <Articles />;
}
