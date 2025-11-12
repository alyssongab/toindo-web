"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

type RestrictedNoticeProps = {
  title?: string;
};

export default function RestrictedNotice({ title }: RestrictedNoticeProps) {
  return (
    <section className="bg-white rounded-3xl p-10 text-gray-800 shadow-lg border border-gray-200">
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center justify-center rounded-full bg-red-50 text-red-700 border border-red-200 px-4 py-2 gap-2">
          <Lock className="h-4 w-4" />
          <span className="text-sm font-semibold">Evento privado</span>
        </div>
        {title && (
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h1>
        )}
        <p className="text-gray-600">
          Este evento é privado e não está disponível para você. Se você recebeu um convite, acesse por ele para visualizar os detalhes e solicitar participação.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/home">
            <Button variant="outline">Voltar para a Home</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
