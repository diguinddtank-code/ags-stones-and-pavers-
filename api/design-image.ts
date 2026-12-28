import { put } from '@vercel/blob';

/*
 * Stores the picture of a 3D Yard Studio design and answers with its address, which
 * /quote writes into the estimate request. The picture holds the design only, never
 * the visitor's contact details. Needs a public Vercel Blob store connected to the
 * project; without one it answers 503 and the request goes out with the 3D link alone.
 */
const MAX = 1_000_000;
const no = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // Only the site itself may store pictures.
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return no(403, 'forbidden');
  if (Number(request.headers.get('content-length')) > MAX) return no(413, 'too large');
  const image = Buffer.from(await request.arrayBuffer());
  if (image.length > MAX) return no(413, 'too large');
  const isJpeg = image.length > 1000 && image.readUInt16BE(0) === 0xffd8 && image.readUInt16BE(image.length - 2) === 0xffd9;
  if (!isJpeg) return no(415, 'not a jpeg');
  try {
    const day = new Date().toISOString().slice(0, 10);
    const { url } = await put(`yard-designs/${day}.jpg`, image, { access: 'public', contentType: 'image/jpeg', addRandomSuffix: true });
    return Response.json({ url });
  } catch (e) {
    console.error('design-image:', e instanceof Error ? e.message : e);
    return no(503, 'storage unavailable');
  }
}
