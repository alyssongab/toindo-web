import React from 'react';

// Imports
import Collection from '@/components/Collection';
import { ActionCard } from "@/components/ActionCard";
import { OrganizerActionCard } from "@/components/OrganizerActionCard";
import { formatEventStatus, formatOrganizerName, formatFullDateTime } from '@/lib/utils';
import Image from 'next/image';
import { MapPin, Ticket, ExternalLink, Crown, CalendarDays, Globe, Lock, Shield  } from 'lucide-react'; 

// Tipos necessários
import { IEvent } from '@/models/event';
import { ParticipantsModal } from './ParticipantsModal';
import { IInvitation } from '@/models/invitation';
import { InvitationsModal } from './InvitationsModal';
import EventMap from '@/components/EventMap';

type UnifiedParticipant = { _id: string; name: string; status: 'confirmed' | 'pending'; kind?: 'registration' | 'invitation'; userId?: string };


const DEFAULT_EVENT_IMAGE = '/images/default-event.png'; 

// Definindo as props que este componente de visualização receberá
type OrganizerEventViewProps = {
  event: IEvent & { participantCount: number };
  userId?: string;
  isEventCreator: boolean;
  initialIsJoined: boolean;
  relatedEvents: { data: IEvent[], totalPages: number };
  invitations: IInvitation[];
  participantsList: UnifiedParticipant[];
  page: string; 
}

export const OrganizerEventView = ({
  event,
  userId,
  isEventCreator,
  initialIsJoined,
  relatedEvents,
  invitations,
  participantsList,
  page
}: OrganizerEventViewProps) => {

  // Toda a lógica de formatação de dados
  const participantCount = event.participantCount ?? 0;
  const capacity = event.capacity ?? 0;
  const hasCapacity = capacity > 0;
  const attendancePercentage = hasCapacity ? (participantCount / capacity) * 100 : 0;

  const eventStatus = formatEventStatus(event.startDateTime);

  return (
    <>
      <section id='organizer-view-section' className="bg-white rounded-3xl p-10 text-gray-800 shadow-lg border border-gray-200">
        <div className="container -mt-4 mx-auto md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">

            {/* --- COLUNA DA ESQUERDA (Conteúdo Principal) --- */}
            <div className="lg:col-span-2 space-y-8">
              <div className="aspect-video relative rounded-2xl overflow-hidden">
                <Image src={event.imageUrl ?? DEFAULT_EVENT_IMAGE} alt="Banner do evento" fill className="object-cover" />
              </div>
              {/* --- Cabeçalho --- */}
               <div>
                <p className={`font-bold text-xl ${eventStatus.color}`}>{eventStatus.text}</p>
                <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-800">{event.title}</h1>
                  {(() => {
                    const vName: string | undefined = (
                      (event as { visibility?: { name?: string } }).visibility?.name
                    );
                    const isPublic = vName === 'Público' || !vName;
                    const isPrivate = vName === 'Privado';
                    const isRestricted = vName === 'Restrito';
                    const Icon = isPublic ? Globe : isPrivate ? Lock : isRestricted ? Shield : Globe;
                    const classes = isPublic
                      ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-400/30'
                      : isPrivate
                        ? 'bg-amber-500/15 text-amber-700 border border-amber-400/30'
                        : 'bg-red-600/15 text-red-700 border border-red-400/30';
                    const label = vName || 'Público';
                    return (
                      <div className={`inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${classes}`}>
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </div>
                    );
                  })()}
                </div>
                <p className="flex items-center gap-2 text-lg text-gray-600 mt-4">
                  Por 
                  <span className="flex items-center gap-1 font-bold">
                    <Crown className="h-5 w-5 text-yellow-500" />
                    {formatOrganizerName(event.organizer.name)}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Bloco de Data */}
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 border border-gray-200 flex flex-col">
                      <CalendarDays className="h-8 w-8 text-blue-500" />
                      <h4 className="font-bold text-gray-800">Data e Horário</h4>
                      <p className="text-sm text-gray-600">{formatFullDateTime(event.startDateTime)}</p>
                  </div>
                  {/* Bloco de Localização */}
                  <a 
                    href={
                      event.locationData?.placeId 
                        ? `https://www.google.com/maps/place/?q=place_id:${event.locationData.placeId}`
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location || '')}`
                    } 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="bg-gray-50 p-4 rounded-lg space-y-2 border border-gray-200 hover:border-blue-500 transition-colors flex flex-col"
                  >
                      <MapPin className="h-8 w-8 text-blue-500" />
                      <h4 className="font-bold text-gray-800 flex items-center gap-1.5">Localização <ExternalLink className="h-3 w-3" /></h4>
                      <p className="text-sm text-gray-600">
                        {event.locationData?.address || event.location || 'Online'}
                      </p>
                      {event.locationData?.addressComponents && (
                        <p className="text-xs text-gray-500">
                          {[
                            event.locationData.addressComponents.city,
                            event.locationData.addressComponents.state
                          ].filter(Boolean).join(', ')}
                        </p>
                      )}
                  </a>
                  {/* Bloco de Custo */}
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 border border-gray-200 flex flex-col">
                      <Ticket className="h-8 w-8 text-blue-500" />
                      <h4 className="font-bold text-gray-800">Custo</h4>
                      <p className="text-sm text-gray-600">{event.isFree ? 'Gratuito' : `R$${event.price}`}</p>
                  </div>
              </div>

            {/* Bloco de Sobre o evento */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
                  <h2 className="text-2xl font-semibold text-gray-800">Sobre o evento</h2>
                  <div className="text-sm font-semibold rounded-full bg-blue-100 px-4 py-1.5 text-blue-700 whitespace-nowrap text-center w-fit">
                    {event.category.name}
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed">{event.description}</p>
                {/* Mapa do evento (mostrado se houver coordenadas) */}
                {event.locationData?.coordinates && (
                  <div className="mt-4">
                    <EventMap
                      coordinates={event.locationData.coordinates}
                      title={event.title}
                      height={360}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* --- COLUNA DA DIREITA (Sidebar) --- */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {isEventCreator ? (
                  <OrganizerActionCard event={event} userId={userId} />
                ) : (
                  userId && (
                    <ActionCard 
                      event={event} 
                      userId={userId} 
                      initialIsJoined={initialIsJoined} 
                    />
                  )
                )}

                {hasCapacity && (
          <ParticipantsModal
                      eventId={event._id}
                      title={event.title}
                      participantCount={participantCount}
                      attendancePercentage={attendancePercentage}
                      capacity={capacity}
            participantsList={participantsList}
            organizerId={userId}
                  />
                )}

                 {isEventCreator && userId && (
                 <InvitationsModal eventId={event._id} invitations={invitations} />
                )}

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Seção de Eventos Relacionados --- */}
      <section className="wrapper my-8 flex flex-col gap-8 md:gap-12">
        <h2 className="text-3xl font-bold text-gray-800">Eventos Relacionados</h2>
        <Collection 
          data={relatedEvents?.data}
          emptyTitle="Nenhum evento relacionado encontrado"
          emptyStateSubtext="Verifique novamente mais tarde"
          collectionType="All_Events"
          limit={3}
          page={page}
          totalPages={relatedEvents?.totalPages}
        />
      </section>
    </>
  )
}