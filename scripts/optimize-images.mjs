// Generates responsive AVIF + WebP variants from assets-src/ (crops only — pixels are never altered).
import sharp from 'sharp';
import { readdirSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
const SRC = 'assets-src', OUT = 'public/images';
const manifest = {};
for (const f of readdirSync(SRC).filter(f => f.endsWith('.png'))) {
  const name = basename(f, '.png');
  const img = sharp(join(SRC, f));
  const { width, height } = await img.metadata();
  if (name.startsWith('logo')) {
    for (const w of [240, 594]) {
      await sharp(join(SRC, f)).resize({ width: w }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/${name}-${w}.webp`);
      await sharp(join(SRC, f)).resize({ width: w }).png({ compressionLevel: 9 }).toFile(`${OUT}/${name}-${w}.png`);
    }
    manifest[name] = { width, height, widths: [240, 594] };
    continue;
  }
  const widths = [480, 800, width].filter((w, i, a) => w <= width && a.indexOf(w) === i);
  for (const w of widths) {
    await sharp(join(SRC, f)).resize({ width: w, withoutEnlargement: true }).avif({ quality: 58, effort: 5 }).toFile(`${OUT}/${name}-${w}.avif`);
    await sharp(join(SRC, f)).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${OUT}/${name}-${w}.webp`);
  }
  manifest[name] = { width, height, widths };
}
writeFileSync('src/data/image-manifest.json', JSON.stringify(manifest, null, 2));
console.log(manifest);
