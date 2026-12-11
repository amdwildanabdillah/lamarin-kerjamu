"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteApplication } from "@/app/actions";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";

export function DeleteApplicationButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Confirm
      title="Hapus lamaran ini?"
      body="Seluruh riwayat dan tonggaknya ikut terhapus. Tidak bisa dibatalkan."
      onConfirm={() => start(() => deleteApplication(id))}
      trigger={
        <Button type="button" variant="destructive" size="lg" className="w-full" disabled={pending}>
          <Trash2 />
          {pending ? "Menghapus…" : "Hapus lamaran"}
        </Button>
      }
    />
  );
}
