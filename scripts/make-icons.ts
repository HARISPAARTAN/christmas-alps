import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const svg = readFileSync('public/icon.svg');
await sharp(svg).resize(192, 192).png().toFile('public/icon-192.png');
await sharp(svg).resize(512, 512).png().toFile('public/icon-512.png');
const art = await sharp(svg).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#0F2A4A' } })
  .composite([{ input: art, gravity: 'center' }])
  .png()
  .toFile('public/icon-maskable-512.png');
console.log('Wrote public/icon-192.png, icon-512.png, icon-maskable-512.png');
