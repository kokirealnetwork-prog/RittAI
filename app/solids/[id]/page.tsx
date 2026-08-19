"use client";

import { PhoneShell } from "@/components/phone-shell";
import { SolidWorkspace } from "@/components/solid-workspace";
import { useSolids } from "@/components/solids-provider";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function SolidPage() {
  const params = useParams<{ id: string }>();
  const { get, hydrated } = useSolids();
  const solid = get(params.id);

  if (!hydrated) {
    return (
      <PhoneShell>
        <div className="flex min-h-dvh items-center justify-center text-sm text-[#4f8a82]">
          読み込み中…
        </div>
      </PhoneShell>
    );
  }

  if (!solid) {
    return (
      <PhoneShell>
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6">
          <p className="text-[#1a4a44]">この立体は見つかりません</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#00a894] shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            ホームへ戻る
          </Link>
        </div>
      </PhoneShell>
    );
  }

  return <SolidWorkspace initial={solid} />;
}
