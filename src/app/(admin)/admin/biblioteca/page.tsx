import type { Metadata } from "next";
import { Library } from "@/components/admin/Library";

export const metadata: Metadata = { title: "Biblioteca" };

export default function Page() {
  return <Library />;
}
