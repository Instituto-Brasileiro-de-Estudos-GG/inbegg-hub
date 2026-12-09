import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/hub/conta/AdminGate";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <Suspense>
      <AdminGate />
    </Suspense>
  );
}
