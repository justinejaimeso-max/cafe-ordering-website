import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const assetsDir = path.join(root, 'assets');
const svgPath = path.join(root, 'public', 'apple-touch-icon.svg');

fs.mkdirSync(assetsDir, { recursive: true });

const svg = fs.readFileSync(svgPath);
const icon = await sharp(svg).resize(1024, 1024).png().toBuffer();

await sharp(icon).toFile(path.join(assetsDir, 'icon.png'));
await sharp(icon).toFile(path.join(assetsDir, 'icon-only.png'));

const logo = await sharp(svg).resize(512, 512).png().toBuffer();
await sharp({
  create: {
    width: 2732,
    height: 2732,
    channels: 4,
    background: '#2C1810',
  },
})
  .composite([{ input: logo, gravity: 'center' }])
  .png()
  .toFile(path.join(assetsDir, 'splash.png'));

console.log('Generated assets/icon.png, icon-only.png, splash.png');
