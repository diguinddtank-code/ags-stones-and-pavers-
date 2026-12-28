// Turns the frames rendered by scripts/blender/wall_section.py into the wall video.
//   node scripts/make-wall-video.mjs <frames-dir> [fps=24]      needs ffmpeg on the PATH
// Frames are flattened on the section's own background. A key frame every 6 frames
// keeps jumping between building stages instant.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [, , src, fps = '24'] = process.argv;
const PAPER = 'f1ece2';
const files = fs.readdirSync(src).filter((f) => /^f\d+\.png$/.test(f)).sort();
const { width, height } = await sharp(path.join(src, files[0])).metadata();
const stills = path.join('public', 'images', 'wall-build');
fs.mkdirSync(stills, { recursive: true });
for (const [name, f] of [['start', files[0]], ['end', files.at(-1)]])
  await sharp(path.join(src, f)).flatten({ background: `#${PAPER}` }).resize(1200, 864).webp({ quality: 66, effort: 6 }).toFile(path.join(stills, `${name}.webp`));
for (const [name, w, h, crf] of [['wall-build', 1200, 864, 27], ['wall-build-mobile', 720, 518, 28]]) {
  const out = path.join('public', 'videos', `${name}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=0x${PAPER}:s=${width}x${height}:r=${fps}`, '-framerate', fps, '-i', path.join(src, 'f%03d.png'),
    '-filter_complex', `[0][1]overlay=shortest=1:format=gbrp,scale=${w}:${h}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(crf), '-g', '6', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', out], { stdio: 'inherit' });
  console.log(name, files.length, 'frames', (fs.statSync(out).size / 1024) | 0, 'KB');
}
