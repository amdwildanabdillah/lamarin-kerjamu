"use client";

import Link from "next/link";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { CalendarCheck, Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";

const item =
  "flex min-h-12 cursor-default select-none items-center gap-3 rounded-xl px-3 py-2 text-[15px] outline-none data-[highlighted]:bg-foreground/[0.07] [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-muted-foreground";

/** Menu aksi kalender: lompat ke hari ini, atau bawa agenda ke aplikasi kalender lain lewat berkas .ics. */
export function CalendarMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant="secondary" size="icon" aria-label="Aksi kalender">
          <Ellipsis />
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={8}
          className="glass z-[70] w-72 rounded-2xl bg-[var(--sheet)] p-1.5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <Menu.Item asChild className={item}>
            <Link href="/kalender">
              <CalendarCheck /> Ke hari ini
            </Link>
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
