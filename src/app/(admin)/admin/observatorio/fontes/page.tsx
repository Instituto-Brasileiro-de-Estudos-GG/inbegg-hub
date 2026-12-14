import type { Metadata } from "next";
import { Sources } from "@/components/admin/Sources";

export const metadata: Metadata = { title: "Fontes e séries" };

export default function Page() {
  return <Sources />;
}
