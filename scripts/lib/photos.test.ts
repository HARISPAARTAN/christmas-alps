import { describe, expect, it } from 'vitest';
import { licenceOk, searchText, stripHtml, toCandidate } from './photos';

const page = (o: Record<string, unknown> = {}, meta: Record<string, string> = {}) => ({
  title: 'File:Kapellbruecke.jpg',
  imageinfo: [{
    thumburl: 'https://upload.wikimedia.org/thumb/330px-K.jpg', url: 'https://upload.wikimedia.org/K.jpg',
    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Kapellbruecke.jpg', width: 4000, height: 3000, mime: 'image/jpeg',
    extmetadata: {
      LicenseShortName: { value: meta.licence ?? 'CC BY-SA 4.0' },
      Artist: { value: meta.artist ?? '<a href="//commons.wikimedia.org/wiki/User:Ann">Ann B.</a>' },
    },
    ...o,
  }],
});

describe('photo helpers', () => {
  it('strips HTML from credits', () => {
    expect(stripHtml('<a href="x">Ann &amp; Bo</a>  <span>(talk)</span>')).toBe('Ann & Bo (talk)');
  });
  it('accepts only free licences', () => {
    for (const l of ['CC0', 'Public domain', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0 de']) expect(licenceOk(l), l).toBe(true);
    for (const l of ['', 'GFDL', 'CC BY-NC 2.0', 'All rights reserved']) expect(licenceOk(l), l).toBe(false);
  });
  it('turns a Maps search text into a Commons search', () => {
    expect(searchText('Kapellbrücke, Luzern')).toBe('Kapellbrücke Luzern');
  });
  it('keeps big, freely licensed photos with an author', () => {
    expect(toCandidate(page())).toEqual({
      title: 'File:Kapellbruecke.jpg', preview: 'https://upload.wikimedia.org/thumb/330px-K.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Kapellbruecke.jpg', author: 'Ann B.', licence: 'CC BY-SA 4.0',
    });
  });
  it('drops small photos, other file types, unfree licences and missing authors', () => {
    expect(toCandidate(page({ width: 640 }))).toBeNull();
    expect(toCandidate(page({ mime: 'image/svg+xml' }))).toBeNull();
    expect(toCandidate(page({}, { licence: 'CC BY-NC 2.0' }))).toBeNull();
    expect(toCandidate(page({}, { artist: ' ' }))).toBeNull();
  });
});
