import { NextResponse } from 'next/server';
import { acceptRegistration, rejectRegistration } from '@/lib/actions/registration.actions';

export async function POST(request: Request) {
  try {
    const { eventId, organizerId, userId, decision, path } = await request.json();
    if (!eventId || !organizerId || !userId || !decision) {
      return NextResponse.json({ success: false, message: 'Parâmetros inválidos.' }, { status: 400 });
    }

    if (decision === 'accept') {
      const res = await acceptRegistration({ eventId, organizerId, userId, path: path || '/' });
      return NextResponse.json({ success: true, result: res });
    }
    if (decision === 'reject') {
      const res = await rejectRegistration({ eventId, organizerId, userId, path: path || '/' });
      return NextResponse.json({ success: true, result: res });
    }

    return NextResponse.json({ success: false, message: 'Decisão inválida.' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro interno';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
