"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatFullDateTime, formatOrganizerName } from "@/lib/utils";
import { IEvent } from "@/models/event";

const DEFAULT_EVENT_IMAGE = '/images/default-event.png';

type InvitePreviewProps = {
  event: IEvent;
  callbackUrl: string;
  notice?: string;
};

export default function InvitePreview({ event, callbackUrl, notice }: InvitePreviewProps) {
  return (
    <section className="bg-white rounded-3xl p-8 md:p-10 text-gray-800 shadow-lg border border-gray-200">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="aspect-video relative rounded-2xl overflow-hidden">
          <Image src={event.imageUrl ?? DEFAULT_EVENT_IMAGE} alt="Banner do evento" fill className="object-cover" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{event.title}</h1>
          <p className="flex items-center gap-2 text-gray-700">
            Por <span className="flex items-center gap-1 font-bold"><Crown className="h-4 w-4 text-yellow-500" />{formatOrganizerName(event.organizer.name)}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-1">
            <CalendarDays className="h-5 w-5 text-blue-500" />
            <p className="text-sm text-gray-600">{formatFullDateTime(event.startDateTime)}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-1">
            <MapPin className="h-5 w-5 text-blue-500" />
            <p className="text-sm text-gray-600">{event.locationData?.address || event.location || 'Online'}</p>
          </div>
        </div>

        <div className="rounded-md border border-amber-300 bg-amber-50 text-amber-800 px-4 py-3 text-sm">
          {notice ?? 'Para aceitar o convite, você precisa estar logado. Entre ou crie uma conta e retornaremos a esta página automaticamente.'}
        </div>

        <div className="flex items-center gap-3">
          <Link href={`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
            <Button className="bg-blue-600 hover:bg-blue-700">Entrar</Button>
          </Link>
          <Link href={`/sign-up?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
            <Button variant="outline">Criar conta</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
