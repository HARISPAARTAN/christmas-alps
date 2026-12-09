export interface Candidate {
  title: string;
  preview: string;
  page: string;
  author: string;
  licence: string;
}

export interface ApiPage {
  title: string;
  imageinfo?: {
    thumburl?: string;
    url: string;
    descriptionurl: string;
    width: number;
    height: number;
    mime: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
}

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß',
  eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', Eacute: 'É', Egrave: 'È',
  agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', aring: 'å', Agrave: 'À', Aacute: 'Á', Acirc: 'Â', Aring: 'Å',
  ccedil: 'ç', Ccedil: 'Ç', igrave: 'ì', iacute: 'í', icirc: 'î', iuml: 'ï', Iacute: 'Í',
  ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ', oslash: 'ø', Oacute: 'Ó', Oslash: 'Ø',
  ugrave: 'ù', uacute: 'ú', ucirc: 'û', Uacute: 'Ú', ntilde: 'ñ', Ntilde: 'Ñ', yacute: 'ý', yuml: 'ÿ', aelig: 'æ', AElig: 'Æ',
};

const decodeEntity = (m: string, body: string): string => {
  if (body[0] === '#') {
    const n = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return Number.isInteger(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
  }
  return ENTITIES[body] ?? m;
};

export const stripHtml = (s: string): string =>
  s.replace(/<[^>]*>/g, ' ')
    .replace(/&(#[0-9]+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);/g, decodeEntity)
    .replace(/\s+/g, ' ')
    .replace(/ +([,.;:)])/g, '$1')
    .replace(/\( +/g, '(')
    .trim();

const FAKE_AUTHOR = /^(own work(\W.*)?|unknown( author)?|anonymous|author unknown)\.?$/i;

export const MAX_WAIT_S = 300;

// Seconds to wait after a 429/503: a numeric Retry-After, else the backoff list; never more than MAX_WAIT_S.
export function retryWait(header: string | null, attempt: number, backoff: number[]): number {
  const n = header != null && header.trim() !== '' ? Number(header) : NaN;
  const wait = Number.isFinite(n) && n >= 0 ? n : (backoff[attempt - 1] ?? backoff[backoff.length - 1]!);
  return Math.min(wait, MAX_WAIT_S);
}

export const licenceOk = (l: string): boolean => /^(cc0|public domain|cc by(-sa)? \d(\.\d)?( [a-z]{2})?)$/i.test(l.trim());

export const searchText = (q: string): string => q.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();

export function toCandidate(p: ApiPage): Candidate | null {
  const ii = p.imageinfo?.[0];
  if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime) || ii.width < 800) return null;
  const meta = ii.extmetadata ?? {};
  const licence = stripHtml(meta.LicenseShortName?.value ?? '');
  const author = stripHtml(meta.Artist?.value ?? '') || stripHtml(meta.Credit?.value ?? '');
  if (!licenceOk(licence) || !author || author.length > 100 || FAKE_AUTHOR.test(author)) return null;
  return { title: p.title, preview: ii.thumburl ?? ii.url, page: ii.descriptionurl, author, licence };
}
