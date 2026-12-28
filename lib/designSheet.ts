import type { Handoff } from './yardDesign';

/*
 * One picture with everything the estimator needs from a 3D Yard Studio design:
 * the property, the area the visitor had open, and the list of stones and sizes.
 */
const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = no;
    im.src = src;
  });

export async function designSheet(h: Handoff): Promise<Blob | null> {
  if (!h.image) return null;
  const [main, detail] = await Promise.all([load(h.image), h.detail ? load(h.detail) : null]);
  const W = 1200, M = 48, mainH = Math.round((W * main.height) / main.width);
  const textX = detail ? 620 : M, textW = W - M - textX;
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const font = '400 23px Barlow, Arial, sans-serif', LH = 31;
  g.font = font;
  const lines: string[] = [];
  for (const item of h.summary.split('\n').slice(1).map((l) => l.replace(/^- /, '')).filter(Boolean)) {
    let line = '';
    for (const word of item.split(' ')) {
      if (line && g.measureText(`${line} ${word}`).width > textW) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line, '');
  }
  const detailH = detail ? Math.round(((620 - M - 32) * detail.height) / detail.width) : 0;
  const top = mainH + 128;
  c.width = W;
  c.height = top + Math.max(detailH, lines.length * LH) + M;
  g.fillStyle = '#f1ece2';
  g.fillRect(0, 0, W, c.height);
  g.drawImage(main, 0, 0, W, mainH);
  g.fillStyle = '#1b1c1d';
  g.font = '700 50px "Barlow Condensed", Arial Narrow, sans-serif';
  g.fillText('3D YARD STUDIO DESIGN', M, mainH + 74);
  g.font = '400 21px Barlow, Arial, sans-serif';
  g.textAlign = 'right';
  g.fillText('Concept. Sizes are approximate.', W - M, mainH + 72);
  g.textAlign = 'left';
  g.fillRect(M, mainH + 94, W - M * 2, 3);
  if (detail) g.drawImage(detail, M, top, 620 - M - 32, detailH);
  g.font = font;
  lines.forEach((l, i) => g.fillText(l, textX, top + 22 + i * LH));
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
}
