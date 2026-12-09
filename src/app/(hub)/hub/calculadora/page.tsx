import type { Metadata } from "next";
import { Suspense } from "react";
import { CalculatorView } from "@/components/hub/calculadora/CalculatorView";

export const metadata: Metadata = { title: "Calculadora · Hub" };

export default function CalculadoraPage() {
  return (
    <Suspense>
      <CalculatorView />
    </Suspense>
  );
}
