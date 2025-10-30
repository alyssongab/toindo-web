export default function AboutPage() {
  return (
    <main className="min-h-[70vh] bg-slate-50">
      <section className="wrapper py-10">
        <div className="mx-auto max-w-4xl bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Sobre o TôIndo</h1>
          <p className="mt-3 text-gray-600 leading-relaxed">
            O TôIndo é uma plataforma para criar, organizar e participar de eventos de forma simples. 
            Você pode publicar eventos públicos, privados ou restritos, gerenciar convites, acompanhar inscrições 
            e compartilhar facilmente com seus amigos ou comunidade.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-5 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Principais recursos</h2>
              <ul className="mt-3 list-disc pl-5 text-gray-700 space-y-1">
                <li>Criação de eventos com data, local e capacidade</li>
                <li>Visibilidade: Público, Privado e Restrito</li>
                <li>Convites com link seguro e validade</li>
                <li>Inscrições e controle de participantes</li>
                <li>Mapa e localização com Google Maps</li>
              </ul>
            </div>
            <div className="rounded-xl border border-gray-200 p-5 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Nossa missão</h2>
              <p className="mt-3 text-gray-700">
                Conectar pessoas em torno de experiências. Queremos facilitar a organização e a descoberta de atividades, 
                com controles de acesso claros e uma experiência fluida para organizadores e participantes.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">Como funciona</h2>
            <ol className="mt-3 list-decimal pl-5 text-gray-700 space-y-1">
              <li>Crie um evento com as informações principais</li>
              <li>Defina a visibilidade e a capacidade</li>
              <li>Compartilhe o link ou envie convites</li>
              <li>Acompanhe inscrições e gerencie participantes</li>
            </ol>
          </div>
        </div>
      </section>
    </main>
  );
}
