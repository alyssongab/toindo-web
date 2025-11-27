import { NextResponse } from "next/server";

type FeedbackPayload = {
  name: string;
  contact?: string;
  type?: "feedback" | "sugestao" | "bug" | string;
  message: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<FeedbackPayload>;
    const name = (body.name || "").trim();
    const contact = (body.contact || "").trim();
    const type = (body.type || "feedback").toString();
    const message = (body.message || "").trim();

    if (!name || !message) {
      return NextResponse.json(
        { error: "Nome e mensagem são obrigatórios." },
        { status: 400 }
      );
    }

    const discordWebhook = process.env.DISCORD_WEBHOOK_URL;
    if (!discordWebhook) {
      return NextResponse.json(
        { error: "Discord não configurado (DISCORD_WEBHOOK_URL ausente)." },
        { status: 500 }
      );
    }

    const content = `📝 Novo ${type}\n👤 ${name}${contact ? ` ( ${contact} )` : ""}\n\n${message}`;

    const discordRes = await fetch(discordWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    if (!discordRes.ok) {
      const text = await discordRes.text();
      return NextResponse.json(
        { error: `Falha no Discord: ${discordRes.status} ${text}` },
        { status: 502 }
      );
    }

    // Optional WhatsApp Cloud API send
    const WA_TOKEN = process.env.WHATSAPP_CLOUD_API_TOKEN;
    const WA_PHONE_ID = process.env.WHATSAPP_PHONE_ID;
    const WA_RECIPIENT = process.env.WHATSAPP_FEEDBACK_RECIPIENT; // E.164 like 5599999999999

    if (WA_TOKEN && WA_PHONE_ID && WA_RECIPIENT) {
      const waUrl = `https://graph.facebook.com/v19.0/${WA_PHONE_ID}/messages`;
      const waBody = {
        messaging_product: "whatsapp",
        to: WA_RECIPIENT,
        type: "text",
        text: { body: `Novo ${type} de ${name}${contact ? ` ( ${contact} )` : ""}:\n\n${message}` },
      };
      try {
        const waRes = await fetch(waUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${WA_TOKEN}`,
          },
          body: JSON.stringify(waBody),
        });
        if (!waRes.ok) {
          // Do not fail the whole request on WhatsApp error; just include a note
          const errText = await waRes.text();
          return NextResponse.json({ ok: true, discord: true, whatsapp: false, whatsappError: errText });
        }
      } catch (e) {
        return NextResponse.json({ ok: true, discord: true, whatsapp: false, whatsappError: String(e) });
      }
      return NextResponse.json({ ok: true, discord: true, whatsapp: true });
    }

    return NextResponse.json({ ok: true, discord: true });
  } catch (err) {
    return NextResponse.json(
      { error: String((err as Error).message || "Erro inesperado") },
      { status: 500 }
    );
  }
}
