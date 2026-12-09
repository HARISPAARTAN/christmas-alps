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

export const stripHtml = (s: string): string =>
  s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

export const licenceOk = (l: string): boolean => /^(cc0|public domain|cc by(-sa)? \d(\.\d)?( [a-z]{2})?)$/i.test(l.trim());

export const searchText = (q: string): string => q.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();

export function toCandidate(p: ApiPage): Candidate | null {
  const ii = p.imageinfo?.[0];
  if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime) || ii.width < 800) return null;
  const meta = ii.extmetadata ?? {};
  const licence = stripHtml(meta.LicenseShortName?.value ?? '');
  const author = stripHtml(meta.Artist?.value ?? '') || stripHtml(meta.Credit?.value ?? '');
  if (!licenceOk(licence) || !author) return null;
  return { title: p.title, preview: ii.thumburl ?? ii.url, page: ii.descriptionurl, author, licence };
}
