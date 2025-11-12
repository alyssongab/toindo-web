"use client";

import { Card, CardContent } from "@/components/ui/card";
import { IEvent } from "@/models/event";
import { Edit, Share2 } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import { DeleteConfirmation } from "./DeleteConfirmation";
import { useState } from "react";

import { useTransition } from "react";
import { usePathname, useRouter  } from "next/navigation";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createInvitation } from "@/lib/actions/invitation.actions";

type OrganizerActionCardProps = {
  event: IEvent;
  userId?: string;
}

export const OrganizerActionCard = ({ event, userId }: OrganizerActionCardProps) => {
  const [isSharing, setIsSharing] = useState(false);

  const [isPending, startTransition] = useTransition();
  const [invitationLink, setInvitationLink] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Open modal to generate/share/copy invitation link
  const handleShareInvite = () => {
    // open modal; link will be generated when modal opens
    setIsModalOpen(true);
  };

  const handleCreateInvitation = async () => {
    if (!userId) return;
    startTransition(async () => {
      const result = await createInvitation({
        eventId: event._id,
        organizerId: userId,
        path: pathname,
      });

      if (result?.success && result.link) {
        setInvitationLink(result.link);
        toast.success('Link de convite criado!');
        router.refresh();
      } else {
        toast.error(result?.message || 'Ocorreu um erro ao criar o convite.');
      }
    });
  };

  // Reseta o formulário quando o modal fecha
  const onModalOpenChange = (open: boolean) => {
    setIsModalOpen(open);
    if (open && !invitationLink && !isPending) {
      // generate link automatically when modal opens
      handleCreateInvitation();
    }
    if (!open) {
      setInvitationLink('');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(invitationLink);
    toast.success('Link do convite copiado!');
  };

  return (
    <>
    <Card className="bg-gray-800 border-gray-700 rounded-2xl">
      <CardContent className="p-4 md:p-6 flex flex-col gap-4">
        <p className="text-base font-semibold text-center text-gray-300 p-2 bg-gray-900/50 rounded-lg">
          Você é o organizador deste evento.
        </p>

        {/* Unified Share/Invite button */}
        <Button onClick={handleShareInvite} variant="outline" className="w-full border-gray-600 bg-yellow-500 hover:bg-yellow-600 text-black font-bold" disabled={isSharing}>
          <Share2 className="h-4 w-4 mr-2" />
          {isSharing ? 'Aguarde...' : 'Compartilhar Convite'}
        </Button>

        {/* Edit and Delete placed side-by-side below the share button */}
        <div className="flex items-center gap-3">
          <Button asChild className="flex-1 bg-transparent border border-yellow-500 text-yellow-500 hover:bg-yellow-600 hover:text-black">
            <Link href={`/events/${event._id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Link>
          </Button>

          <div className="flex-1">
            <DeleteConfirmation eventId={event._id} />
          </div>
        </div>
      </CardContent>
  </Card>

  {/* Invitation modal kept for copying/sharing the generated link */}
  <Dialog open={isModalOpen} onOpenChange={onModalOpenChange}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle>Criar Convite</DialogTitle>
          <DialogDescription>
            Gere um link de convite para compartilhar com quem você quiser. Ao acessar o link, o usuário será solicitado a fazer login para aceitar o convite.
          </DialogDescription>
        </DialogHeader>

        {!invitationLink ? (
          <div className="flex flex-col gap-4 py-4">
            <Button onClick={handleCreateInvitation} disabled={isPending} className="bg-yellow-500 text-black hover:bg-yellow-600">
              {isPending ? 'Gerando link...' : 'Gerar Link de Convite'}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 py-4">
            <p className="text-sm text-gray-400">Link gerado com sucesso! Envie para seu convidado.</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={invitationLink}
                readOnly
                className="bg-gray-900 border-gray-700 text-gray-300 rounded-md px-3 py-2 w-full"
              />
              <Button size="icon" onClick={copyToClipboard}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                onClick={async () => {
                  try {
                    if (navigator.share) {
                      await navigator.share({
                        title: event.title,
                        text: `Você foi convidado para: ${event.title}`,
                        url: invitationLink,
                      });
                    } else {
                      await navigator.clipboard.writeText(invitationLink);
                      toast.success('Link copiado para a área de transferência!');
                    }
                  } catch (err) {
                    await navigator.clipboard.writeText(invitationLink);
                    toast.success('Link copiado para a área de transferência!');
                  }
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                Compartilhar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
};