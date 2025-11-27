"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ContactPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const discordEnabled = !!process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER; // E.164 (ex: 5599999999999)
  const repoIssuesUrl = process.env.NEXT_PUBLIC_REPO_ISSUES_URL || "";
  const [sending, setSending] = useState(false);

  const form = useForm<{ name: string; contact?: string; type: string; message: string }>({
    defaultValues: { name: "", contact: "", type: "feedback", message: "" },
  });

  async function onSubmit(values: { name: string; contact?: string; type: string; message: string }) {
    if (!values.name?.trim() || !values.message?.trim()) {
      toast.error("Por favor, preencha seu nome e a mensagem.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          contact: values.contact?.trim(),
          type: values.type,
          message: values.message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Falha ao enviar feedback");
      toast.success("Mensagem enviada com sucesso! Obrigado pelo feedback.");
      form.reset();
    } catch (err) {
      toast.error(String((err as Error).message || "Erro inesperado."));
    } finally {
      setSending(false);
    }
  }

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

          </div>

          <div className="rounded-xl border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">Feedback / Sugestões</h2>
            <p className="mt-2 text-sm text-gray-600">Envie seu comentário. Nós recebemos via Discord e opcionalmente pelo WhatsApp.</p>
            <Form {...form}>
              <form className="mt-4 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    rules={{ required: "Informe seu nome" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seu nome</FormLabel>
                        <FormControl>
                          <Input placeholder="Seu nome" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="contact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contato (e-mail ou telefone)</FormLabel>
                        <FormControl>
                          <Input placeholder="Opcional" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <FormControl>
                          <select className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 text-sm" {...field}>
                            <option value="feedback">Feedback</option>
                            <option value="sugestao">Sugestão</option>
                            <option value="bug">Bug</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex items-end">
                    {whatsappNumber && (
                      <a
                        className="w-full h-10 inline-flex items-center justify-center rounded-md border border-green-600 text-green-700 hover:bg-green-50 text-sm"
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Olá! Gostaria de enviar um feedback/sugestão sobre o TôIndo.")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Enviar via WhatsApp
                      </a>
                    )}
                  </div>
                </div>
                <FormField
                  control={form.control}
                  name="message"
                  rules={{ required: "Escreva sua mensagem" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mensagem</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Sua mensagem" className="min-h-28" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex items-center gap-3">
                  <Button type="submit" disabled={sending} className="bg-blue-600 hover:bg-blue-700">
                    {sending ? "Enviando..." : "Enviar"}
                  </Button>
                  {/* Discord hint removed per request */}
                </div>
              </form>
            </Form>
          </div>
        </div>
      </section>
    </main>
  );
}
