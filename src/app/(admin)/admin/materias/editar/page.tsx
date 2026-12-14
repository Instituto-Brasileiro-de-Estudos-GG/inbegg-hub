import type { Metadata } from "next";
import { Editor } from "@/components/admin/Editor";

export const metadata: Metadata = { title: "Editar matéria" };

export default function Page() {
  return <Editor />;
}
