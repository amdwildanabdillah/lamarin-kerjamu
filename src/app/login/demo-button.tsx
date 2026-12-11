"use client";

import { useFormStatus } from "react-dom";
import { masukDemo } from "./actions";
import { Button } from "@/components/ui/button";

function Tombol() {
  const { pending } = useFormStatus();
  return (
    <Button size="lg" className="w-full" disabled={pending}>
      {pending ? "Menyiapkan demo…" : "Coba demo"}
    </Button>
  );
}

export function DemoButton() {
  return (
    <form action={masukDemo}>
      <Tombol />
    </form>
  );
}
