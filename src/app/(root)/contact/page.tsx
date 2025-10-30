export default function ContactPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const repoIssuesUrl = '';

  return (
    <main className="min-h-[70vh] bg-slate-50">
      <section className="wrapper py-10">
        <div className="mx-auto max-w-3xl bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-10 space-y-8">
          <header>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Contato</h1>
            <p className="mt-3 text-gray-600">Tem dúvidas, sugestões ou encontrou um problema? Fale com a gente.</p>
          </header>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-5 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Suporte</h2>
              {contactEmail ? (
                <p className="mt-3 text-gray-700">
                  Envie um e-mail para <a className="text-blue-600 hover:underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>
                </p>
              ) : (
                <p className="mt-3 text-gray-700">
                  Defina a variável <code className="px-1 py-0.5 bg-gray-200 rounded">NEXT_PUBLIC_CONTACT_EMAIL</code> para exibir o e-mail aqui.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 p-5 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Feedback e bugs</h2>
              <p className="mt-3 text-gray-700">
                Envie-nos um feedback no link: {" "}
                <br/>
                <a className="text-blue-600 hover:underline" href={repoIssuesUrl} rel="noreferrer">
                  Em breve
                </a>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">Mensagem rápida</h2>
            <p className="mt-3 text-gray-700">Em breve teremos um formulário de contato por aqui.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
