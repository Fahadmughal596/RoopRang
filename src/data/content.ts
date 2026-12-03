/**
 * All site content lives in /content/*.json — those files are what the
 * /admin panel (Decap CMS) edits. This module only types them and adds
 * small derived helpers. Image fields are paths such as
 * "/images/emerald-seated-1122.webp" (optimised originals) or
 * "/uploads/new-photo.jpg" (uploaded through the admin panel).
 */
import manifest from './image-manifest.json';
import settingsJson from '../../content/settings.json';
import productsJson from '../../content/products.json';
import heroJson from '../../content/hero.json';
import statementJson from '../../content/statement.json';
import collectionsJson from '../../content/collections.json';
import exploreJson from '../../content/explore.json';
import craftJson from '../../content/craft.json';
import signatureJson from '../../content/signature.json';
import stitchingJson from '../../content/stitching.json';
import storyJson from '../../content/story.json';
import closingJson from '../../content/closing.json';

export type ImageMeta = { width: number; height: number; widths: number[] };
export const images = manifest as Record<string, ImageMeta>;

/* ------------------------------------------------------------------ types */
export type Settings = {
  brandName: string; tagline: string; taglineUrdu: string; taglineUrduMeaning: string;
  whatsapp: string; email: string; phone: string; city: string;
  instagram: string; facebook: string; tiktok: string; youtube: string;
  newsletterEndpoint: string; metaDescription: string;
};
export type Product = {
  id: string; name: string; shade: string; swatch: string; ground: 'dark' | 'light';
  short: string; description: string; price?: string;
  front: string; seated: string; side: string; back: string;
};
export type Hero = {
  eyebrow: string; titleLine1: string; titleLine2: string; subtitle: string;
  primaryCta: string; secondaryCta: string; edgeLeft: string; intervalSeconds: number;
  slides: { label: string; image: string; background: string; alt?: string }[];
};
export type CraftStep = { title: string; text: string; detail: string; focusX: number; focusY: number; zoom: number };

export const settings = settingsJson as Settings;
export const products = (productsJson as { items: Product[] }).items;
export const hero = heroJson as Hero;
export const statement = statementJson as {
  eyebrow: string; line1: string; line2: string; body: string;
  imageLeft: string; captionLeft: string; imageRight: string; captionRight: string;
};
export const collectionsSection = collectionsJson as {
  eyebrow: string; title: string; subtitle: string; items: { title: string; line: string; image: string; link: string }[];
};
export const collections = collectionsSection.items;
export const explore = exploreJson as { eyebrow: string; titleLine1: string; titleLine2: string };
export const craft = craftJson as {
  eyebrow: string; titleLine1: string; titleLine2: string; subtitle: string; image: string; steps: CraftStep[];
};
export const signature = signatureJson as {
  eyebrow: string; title: string; subtitle: string; ctaLabel: string;
  tiles: { title: string; line: string; image: string; product: string }[];
};
export const stitching = stitchingJson as {
  eyebrow: string; titleLine1: string; titleLine2: string; subtitle: string; formTitle: string; image: string;
  steps: { title: string; text: string }[]; measurementOptions: string[];
};
export const story = storyJson as {
  eyebrow: string; titleLine1: string; titleLine2: string; paragraph1: string; paragraph2: string;
  ctaLabel: string; imageMain: string; imageSmall: string;
};
export const closing = closingJson as {
  line1: string; line2: string; image: string; footerLine1: string; footerLine2: string; footerAbout: string;
};

/* ---------------------------------------------------------------- helpers */
export const pieceById = (id: string) => products.find((p) => p.id === id) ?? products[0];
export const pad = (n: number) => String(n).padStart(2, '0');

/** Alt text for the supplied photographs; uploaded images fall back to the nearest caption. */
const altByKey: Record<string, string> = {
  'emerald-seated': 'Model seated by a sunlit window in the emerald green embroidered kurta, sharara and net dupatta',
  'emerald-front': 'Front view of the emerald green embroidered sharara set with gold-bordered net dupatta',
  'emerald-seated-2': 'The emerald green sharara set, seated at the window',
  'emerald-back': 'Back view of the emerald kurta showing the gold tassel tie and draped dupatta',
  'emerald-profile': 'Side profile in the emerald kurta, hand raised to the window',
  'pearl-window': 'Model standing at a window in the pearl white embroidered kurta, sharara and dupatta',
  'pearl-seated': 'Model seated on a window ledge in the pearl white sharara set with gold borders',
  'pearl-front': 'Front view of the pearl white embroidered sharara set with gold-edged net dupatta',
  'pearl-front-2': 'The pearl white sharara set, standing beside a dining chair',
  'pearl-seated-2': 'The pearl white sharara set, seated at the window',
  'pearl-profile': 'Side profile in the pearl white kurta with gold neckline embroidery',
  'pearl-back': 'Back view of the pearl white kurta with tassel tie and flowing dupatta',
  'detail-neckline': 'Close-up of the gold embroidered neckline and floral motifs on emerald fabric',
  'detail-hem': 'Close-up of the layered gold borders on the emerald sharara hem',
  'detail-dupatta': 'Close-up of the emerald net dupatta with scattered gold dots and ribbon border',
  'detail-kurta': 'Close-up of gold floral motifs and the embroidered hem of the pearl white kurta',
};

/** "/images/pearl-front-1122.webp" → "pearl-front" when it is one of the optimised originals. */
export function imageKey(path: string): string | null {
  const m = /images\/([a-z0-9-]+?)-(\d+)\.(webp|avif|png|jpe?g)$/i.exec(path);
  return m && images[m[1]] ? m[1] : null;
}
export function altFor(path: string, fallback = ''): string {
  const k = imageKey(path);
  return (k && altByKey[k]) || fallback;
}

export const nav = [
  { label: 'Home', href: '#top' },
  { label: 'Collections', href: '#explore' },
  { label: 'Festive Wear', href: '#signature' },
  { label: 'Custom Stitching', href: '#custom-stitching' },
  { label: 'New Arrivals', href: '#collections' },
  { label: 'Our Story', href: '#our-story' },
];
