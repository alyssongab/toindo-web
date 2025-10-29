import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Collection from '@/components/Collection'
import { authOptions } from '@/lib/auth'
import { getServerSession } from 'next-auth/next'
import { getEventsByUser, getRegisteredEvents } from '@/lib/actions/event.actions'
import { SearchParamProps } from '@/types'
import { redirect } from 'next/navigation'
import React from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function MyEventsPage({ searchParams }: SearchParamProps) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    redirect('/api/auth/signin'); 
  }

  const resolvedSearchParams = await searchParams;
  const organizedPage = Number(resolvedSearchParams?.organized_page) || 1;
  const registeredPage = Number(resolvedSearchParams?.registered_page) || 1;

  const organizedEvents = await getEventsByUser({ userId, page: organizedPage, limit: 6 });
  const registeredEvents = await getRegisteredEvents({ userId, page: registeredPage, limit: 6 });
  
  return (
    <>
      <section className="bg-primary-50 bg-dotted-pattern bg-cover bg-center -mt-10 py-8 sm:py-10 md:py-12">
        <div className="wrapper px-4 sm:px-6 lg:px-8 flex items-center justify-center sm:justify-between">
          <h1 className="text-center text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold sm:text-left">
            Meus Eventos
          </h1>
        </div>
      </section>

      <section className="wrapper px-4 sm:px-6 lg:px-8 -mt-12 py-8 md:py-10">
        <Tabs defaultValue="organizando" className="w-full max-w-6xl mx-auto">
          
          <TabsList className="flex w-full rounded-xl bg-slate-50 p-1 h-auto">
            <TabsTrigger 
              value="organizando" 
              className="hover:cursor-pointer w-full rounded-lg py-3 text-xs sm:text-sm md:text-base font-medium text-gray-400 transition-all hover:text-black data-[state=active]:bg-azul-2 data-[state=active]:text-black data-[state=active]:shadow-sm">
              Organizando
            </TabsTrigger>
            <TabsTrigger 
              value="participando"
              className="hover:cursor-pointer w-full rounded-lg py-3 sm:py-4 text-xs sm:text-sm md:text-base font-medium text-gray-400 transition-all hover:text-black data-[state=active]:bg-azul-2 data-[state=active]:text-black data-[state=active]:shadow-sm">
              Participando
            </TabsTrigger>
          </TabsList>

          <TabsContent value="organizando" className="mt-6 sm:mt-8">
            <Collection 
              data={organizedEvents?.data}
              emptyTitle="Você não organizou nenhum evento ainda"
              emptyStateSubtext="Não se preocupe, comece a criar um agora!"
              collectionType="Events_Organized"
              limit={6}
              page={organizedPage}
              urlParamName="organized_page"
              totalPages={organizedEvents?.totalPages}
              userId={userId}
            />
          </TabsContent>

          <TabsContent value="participando" className="mt-6 sm:mt-8">
            <Collection 
              data={registeredEvents?.data}
              emptyTitle="Nenhuma inscrição encontrada"
              emptyStateSubtext="Explore os eventos e encontre sua próxima experiência!"
              collectionType="Events_Participated"
              limit={6}
              page={registeredPage}
              urlParamName="registered_page"
              totalPages={registeredEvents?.totalPages}
              userId={userId}
            />
          </TabsContent>
        </Tabs>
      </section>

      {/* floating action button pra criar novo evento */}
      <Link
        href="/events/create"
        aria-label="Criar novo evento"
        title="Criar novo evento"
        className="fixed bottom-6 right-6 z-50"
      >
        <div className="flex items-center justify-center rounded-full w-14 h-14 md:w-16 md:h-16 bg-azul-2 hover:bg-azul-1 text-white shadow-xl transition-colors">
          <Plus className="w-7 h-7 md:w-8 md:h-8" />
        </div>
      </Link>
    </>
  )
}