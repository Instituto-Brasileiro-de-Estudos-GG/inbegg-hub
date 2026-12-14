import type { Metadata } from "next";
import { Importer } from "@/components/admin/Importer";

export const metadata: Metadata = { title: "Importar e revisar" };

export default function Page() {
  return <Importer />;
}
