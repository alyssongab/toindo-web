import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file');

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 });
    }

    const cloud = process.env.CLOUDINARY_CLOUD_NAME;
    const preset = process.env.CLOUDINARY_UPLOAD_PRESET;

    if (!cloud || !preset) {
      return NextResponse.json({ error: 'Cloudinary não configurado' }, { status: 500 });
    }

    const body = new FormData();
    body.append('file', file);
    body.append('upload_preset', preset);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
      method: 'POST',
      body,
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Upload failed' },
        { status: res.status || 400 }
      );
    }

    return NextResponse.json({ url: data.secure_url, public_id: data.public_id });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Upload error';
    console.error('Upload error:', e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}