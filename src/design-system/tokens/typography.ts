// The type of the design system (#769; spec 190): Noto Sans JP for the Japanese of the app, Inter for the English
// phrases, each in the two weights the design system uses, and the type scale in points.
export const typography = {
  // The names the fonts are loaded under (src/fonts.ts). Each weight is a font of its own; a style sets the family and
  // the weight together, so iOS picks the face of that weight and Android draws no fake bold over the semibold face.
  family: {
    ja: { regular: 'NotoSansJP_400Regular', semibold: 'NotoSansJP_600SemiBold' },
    en: { regular: 'Inter_400Regular', semibold: 'Inter_600SemiBold' },
  },
  size: {
    pageTitle: 24,
    section: 18,
    body: 15,
    caption: 12,
    // The English phrase of a card or a question: the top of #769's 24 to 30.
    phrase: 30,
  },
  weight: {
    // Headings and every other text that stands out.
    semibold: '600',
    regular: '400',
  },
} as const;

export type TypeSizeToken = keyof typeof typography.size;
export type TypeWeightToken = keyof typeof typography.weight;
