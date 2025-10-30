"use server";

import { connectToDatabase } from '@/lib/mongodb';
import Registration from '@/models/registration';
import Event from '@/models/event';
import { handleError } from '@/lib/utils';
import { revalidatePath } from 'next/cache';

type ToggleRegistrationParams = {
  eventId: string;
  userId: string;
  path: string;
}

type DeleteRegistrationParams = {
  eventId: string;
  userId: string;
  path: string;
}

export const toggleRegistration = async ({ eventId, userId, path }: ToggleRegistrationParams) => {
  try {
    await connectToDatabase();

  // Verifica se o usuário já está inscrito/solicitou no evento
  const existingRegistration = await Registration.findOne({ event: eventId, user: userId });

    if (existingRegistration) {
      // Se já estiver inscrito, cancela a inscrição (deleta o documento)
      await Registration.findByIdAndDelete(existingRegistration._id);
      
      revalidatePath(path); // Atualiza a página para refletir a mudança
      return { message: 'Inscrição cancelada com sucesso.' };
    } else {
      // Se não estiver inscrito, realiza a inscrição (ou pedido, dependendo da visibilidade)
      const event = await Event.findById(eventId).populate('visibility', '_id name');
      if (!event) throw new Error('Evento não encontrado.');
      const visibilityName: string | undefined = (
        (event as { visibility?: { name?: string } }).visibility?.name
      );

      if (visibilityName === 'Privado') {
        // Em eventos privados, cria uma solicitação pendente
        await Registration.create({
          event: eventId,
          user: userId,
          status: 'pending',
        });
        revalidatePath(path);
        return { message: 'Solicitação enviada! Aguarde aprovação do organizador.' };
      } else {
        // Eventos públicos e restritos: valida capacidade considerando apenas confirmados
        const currentConfirmed = await Registration.countDocuments({ event: eventId, status: 'confirmed' });
        if (event.capacity && currentConfirmed >= event.capacity) {
          throw new Error('Não há mais vagas para este evento.');
        }
        await Registration.create({
          event: eventId,
          user: userId,
          status: 'confirmed',
        });
        revalidatePath(path);
        return { message: 'Inscrição realizada com sucesso!' };
      }
    }
  } catch (error) {
    handleError(error);
  }
}


export async function deleteRegistration({ eventId, userId, path }: DeleteRegistrationParams) {
  try {
    await connectToDatabase();

    await Registration.deleteOne({ event: eventId, user: userId });

    revalidatePath(path);
  } catch (error) {
    handleError(error);
  }
}

type UpdateRegistrationStatusParams = {
  eventId: string;
  organizerId: string;
  userId: string;
  status: 'confirmed' | 'denied';
  path: string;
}

export async function updateRegistrationStatus({ eventId, organizerId, userId, status, path }: UpdateRegistrationStatusParams) {
  try {
    await connectToDatabase();

    const event = await Event.findById(eventId).select('organizer capacity');
    if (!event) throw new Error('Evento não encontrado.');
    if (String(event.organizer) !== organizerId) {
      throw new Error('Apenas o organizador pode gerenciar solicitações.');
    }

    if (status === 'confirmed') {
      // Confirma a solicitação pendente
      const reg = await Registration.findOneAndUpdate(
        { event: eventId, user: userId, status: 'pending' },
        { $set: { status: 'confirmed' } },
        { new: true }
      );
      if (!reg) throw new Error('Solicitação não encontrada ou já processada.');
    } else {
      // denied -> exclui a pendência
      await Registration.deleteOne({ event: eventId, user: userId, status: 'pending' });
    }

    revalidatePath(path);
    return { success: true };
  } catch (error) {
    return { success: false, message: handleError(error) };
  }
}

export async function acceptRegistration(params: Omit<UpdateRegistrationStatusParams, 'status'>) {
  return updateRegistrationStatus({ ...params, status: 'confirmed' });
}

export async function rejectRegistration(params: Omit<UpdateRegistrationStatusParams, 'status'>) {
  return updateRegistrationStatus({ ...params, status: 'denied' });
}