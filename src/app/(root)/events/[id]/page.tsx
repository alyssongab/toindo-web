import { notFound } from 'next/navigation';
import { getEventById, getRelatedEventsByCategory } from '@/lib/actions/event.actions';
import { SearchParamProps } from '@/types';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Registration from "@/models/registration";
import { OrganizerEventView } from '@/components/OrganizerEventView';
import { VisitorEventView } from '@/components/VisitorEventView';
import InvitePreview from '@/components/InvitePreview';
import RestrictedNotice from '@/components/RestrictedNotice';
import { getEventRegistrationsAndInvitations, getInvitationsByEvent, getInvitationByToken } from '@/lib/actions/invitation.actions';


const EventDetailsPage = async ({ params, searchParams }: SearchParamProps) => {

  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  
  const page = (Array.isArray(resolvedSearchParams.page) 
                    ? resolvedSearchParams.page[0] 
                    : resolvedSearchParams.page) || '1';
  const inviteToken = resolvedSearchParams.invite_token as string;
  
  
  // Busca todos os dados
  const eventPromise = getEventById(id);
  const sessionPromise = getServerSession(authOptions);
  const [eventData, session] = await Promise.all([eventPromise, sessionPromise]);
  let event = eventData;
  
  if (!event) {
    notFound();
  }
  
  const userId = session?.user?.id;
  const isEventCreator = userId ? userId === event.organizer._id.toString() : false;
  const existingRegistration = userId ? await Registration.findOne({ event: id, user: userId }) : null;
  const initialIsJoined = !!existingRegistration;
  const initialRegistrationStatus: 'pending' | 'confirmed' | undefined = existingRegistration?.status;

  const relatedEvents = await getRelatedEventsByCategory({
    categoryId: event.category._id,
    eventId: event._id,
    page: (Array.isArray(resolvedSearchParams.page) 
            ? resolvedSearchParams.page[0] 
            : resolvedSearchParams.page) || '1',
  }) || { data: [], totalPages: 0 };

const invitationsResult = (isEventCreator && userId)
    ? await getInvitationsByEvent({ eventId: event._id, organizerId: userId })
    : null;
  
  const invitations = invitationsResult?.invitations || [];

  if (invitationsResult?.cleanupPerformed) {
    event = await getEventById(id);
    if (!event) notFound();
  }

    let invitation = null;
    let inviteError = null;
    
    // Usando a variável local 'inviteToken'
    if (inviteToken) {
        const invitationResult = await getInvitationByToken(inviteToken);
        invitation = invitationResult?.data;
        inviteError = invitationResult?.error;
    }

  // Se há convite e o usuário não está logado: mostrar prévia limitada e CTA para login/cadastro
  if (inviteToken && !userId) {
    // Reconstrói a URL relativa com o token para callback
    const qs = new URLSearchParams();
    Object.entries(resolvedSearchParams).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach((val) => qs.append(k, String(val)));
      else if (v) qs.set(k, String(v));
    });
    const relativeUrl = `/events/${id}${qs.toString() ? `?${qs.toString()}` : ''}`;
    return (
      <InvitePreview event={event} callbackUrl={relativeUrl} />
    );
  }

  // Access control for 'Restrito'
  const visibilityName: string | undefined = (
    (event as { visibility?: { name?: string } } | null | undefined)?.visibility?.name
  );
  const isRestricted = visibilityName === 'Restrito';
  if (isRestricted && !isEventCreator) {
    const hasRegistration = !!existingRegistration;
    const hasValidInvite = !!invitation && !inviteError;
    if (!hasRegistration && !hasValidInvite) {
      return <RestrictedNotice title={event.title} />
    }
  }

  const participantsList = await getEventRegistrationsAndInvitations(id);  

  const organizerViewProps = {
    event,
    userId,
    isEventCreator,
    initialIsJoined,
    relatedEvents,
    invitations,
    participantsList,
    page: page,
  };

  const visitorViewProps = {
    event,
    userId,
    isEventCreator,
    initialIsJoined,
    initialRegistrationStatus,
    relatedEvents,
    searchParams: resolvedSearchParams,
    invitation,
    inviteError,
  };

  // Renderiza um componente ou outro
  return (
    <>
      {isEventCreator ? (
        <OrganizerEventView {...organizerViewProps} />
      ) : (
        <VisitorEventView {...visitorViewProps} />
      )}
    </>
  )
}

export default EventDetailsPage;