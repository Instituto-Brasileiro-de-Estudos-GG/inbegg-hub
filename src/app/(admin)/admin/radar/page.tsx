import type { Metadata } from "next";
import { RadarAdmin } from "@/components/admin/Radar";

export const metadata: Metadata = { title: "Radar Regulatório" };

export default function Page() {
  return <RadarAdmin />;
}
