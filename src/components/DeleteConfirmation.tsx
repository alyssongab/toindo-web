'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

import { deleteEvent } from '@/lib/actions/event.actions'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const DeleteConfirmation = ({ eventId }: { eventId: string }) => {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          className="w-full bg-red-600 hover:bg-red-700 text-white border border-red-600 hover:border-red-700 h-10 px-4"
          disabled={isPending}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          {isPending ? 'Excluindo...' : 'Excluir'}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="bg-white">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-gray-900">Tem certeza que quer apagar?</AlertDialogTitle>
          <AlertDialogDescription className="p-regular-16 text-gray-600">
            Isso vai deletar permanentemente esse evento.
            Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel className="bg-gray-100 text-gray-800 hover:bg-gray-200 border-none">Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              startTransition(async () => {
                await deleteEvent({ eventId }) 

                router.push('/explore-events')
              })
            }
            className="bg-red-600 hover:bg-red-700 text-white"
            disabled={isPending}
          >
            {isPending ? 'Excluindo...' : 'Excluir'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}