import { describe, expect, it } from 'vitest';
import { licenceOk, retryWait, searchText, stripHtml, toCandidate } from './photos';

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
  it('decodes entities once and tidies spacing', () => {
    expect(stripHtml('a&nbsp;&nbsp;b')).toBe('a b');
    expect(stripHtml('a&#160;b')).toBe('a b');
    expect(stripHtml('it&#x27;s')).toBe("it's");
    expect(stripHtml('&lt;b&gt;')).toBe('<b>');
    expect(stripHtml('&amp;quot;')).toBe('&quot;');
    expect(stripHtml('<b>Ann</b>, Bo')).toBe('Ann, Bo');
    expect(stripHtml('M&uuml;ller &amp; Fran&ccedil;ois')).toBe('Müller & François');
    expect(stripHtml('( x <i>y</i> )')).toBe('(x y)');
  });
  it('rejects fake authors', () => {
    for (const a of ['Own work', 'own work.', 'Unknown', 'ANONYMOUS', 'Author unknown.', 'Unknown author', 'unknown author.', 'Own work, by Ann', 'Own work by Ann', '<b> </b>', 'x'.repeat(101)]) {
      expect(toCandidate(page({}, { artist: a })), a).toBeNull();
    }
    expect(toCandidate(page({}, { artist: 'Ann, own work' }))).not.toBeNull();
  });
  it('computes the wait after a 429', () => {
    const b = [30, 60, 120, 240];
    expect(retryWait('7', 1, b)).toBe(7);
    expect(retryWait(null, 2, b)).toBe(60);
    expect(retryWait('', 3, b)).toBe(120);
    expect(retryWait('abc', 4, b)).toBe(240);
    expect(retryWait('-5', 1, b)).toBe(30);
    expect(retryWait('9999', 1, b)).toBe(300);
  });
  it('judges licences', () => {
    expect(licenceOk('CC BY-NC-SA 4.0')).toBe(false);
    expect(licenceOk('CC BY-ND 2.0')).toBe(false);
    expect(licenceOk('CC BY-SA 2.5 CH')).toBe(true);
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
