"use client";

import { useFormStatus } from "react-dom";
import { signIn } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button size="lg" className="w-full" disabled={pending}>
      {pending ? "Masuk…" : "Masuk"}
    </Button>
  );
}

export function LoginForm() {
  return (
    <form action={signIn} className="space-y-5">
      <div className="overflow-hidden rounded-[20px] bg-card [&>*+*]:border-t [&>*+*]:border-border">
        <label className="flex items-center gap-3 px-5">
          <span className="w-20 shrink-0 text-[15px]">Email</span>
          <Input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="nama@email.com" className="h-14" />
        </label>
        <label className="flex items-center gap-3 px-5">
          <span className="w-20 shrink-0 text-[15px]">Sandi</span>
          <Input name="password" type="password" required autoComplete="current-password" placeholder="Wajib" className="h-14" />
        </label>
      </div>
      <Submit />
    </form>
  );
}
