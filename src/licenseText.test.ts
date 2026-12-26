import licenses from './licenses.json';
import { licenseText, reflow } from './licenseText';

test('the lines of a paragraph are joined, and the blank lines between paragraphs stay', () => {
  const file = [
    'MIT License',
    '',
    'Permission is hereby granted, free of charge, to any person obtaining',
    'a copy of this software and associated documentation files (the',
    '"Software"), to deal in the Software without restriction.',
    '',
    'THE SOFTWARE IS PROVIDED "AS IS".',
    '',
  ].join('\r\n');
  expect(reflow(file)).toBe(
    [
      'MIT License',
      '',
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction.',
      '',
      'THE SOFTWARE IS PROVIDED "AS IS".',
      '',
    ].join('\n'),
  );
});

test('centred titles and list items stay on their own lines; the rest of an item joins it', () => {
  const file = [
    'Apache License',
    '                           Version 2.0, January 2004',
    '                        http://www.apache.org/licenses/',
    '',
    '   1. Definitions.',
    '',
    '      "License" shall mean the terms and conditions for use, reproduction,',
    '      and distribution as defined by Sections 1 through 9 of this document.',
    '',
    '      (a) You must give any other recipients of the Work or',
    '          Derivative Works a copy of this License; and',
    '      (b) You must cause any modified files to carry prominent notices',
    '          stating that You changed the files; and',
    '- one',
    '- two',
    '* three',
  ].join('\n');
  expect(reflow(file)).toBe(
    [
      'Apache License',
      '                           Version 2.0, January 2004',
      '                        http://www.apache.org/licenses/',
      '',
      '   1. Definitions.',
      '',
      '      "License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.',
      '',
      '      (a) You must give any other recipients of the Work or Derivative Works a copy of this License; and',
      '      (b) You must cause any modified files to carry prominent notices stating that You changed the files; and',
      '- one',
      '- two',
      '* three',
    ].join('\n'),
  );
});

test('in every license text of the list, only spaces and line breaks change, and no line is added', () => {
  const words = (t: string) => t.split(/\s+/).filter((w) => w !== '');
  for (const text of licenses.texts) {
    const shown = reflow(text);
    expect(words(shown)).toEqual(words(text));
    expect(shown.split('\n').length).toBeLessThanOrEqual(text.split(/\r\n?|\n/).length);
  }
});

test('at least one license text of the list comes out with fewer lines: joining is shown on real data (spec 152)', () => {
  // The same split on both sides, so that reading \r\n as \n does not count as joining.
  const lines = (t: string) => t.split(/\r\n?|\n/).length;
  const shortened = licenses.texts.filter((text) => lines(reflow(text)) < lines(text));
  expect(shortened.length).toBeGreaterThan(0);
});

test('a package without a license file says so; one with a file shows it joined', () => {
  const bare = licenses.packages.find((p) => p.text === null);
  const filed = licenses.packages.find((p) => p.text !== null);
  if (!bare || !filed || filed.text === null) throw new Error('the list has both kinds of package');
  expect(licenseText(bare.text, licenses.texts)).toBe('このパッケージには、ライセンスのファイルがありません。');
  expect(licenseText(filed.text, licenses.texts)).toBe(reflow(licenses.texts[filed.text]));
});
