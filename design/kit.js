// The drawings of the mocks. The leaf is leaf B of the proposals (not yet in src/Leaf.tsx); the icons are the reference for src/Icon.tsx.
// An element with data-leaf="pale|turning|turned|masked" gets the leaf (masked: the leaf of a phrase set turned off), one with data-icon="<name>" gets the icon.
// data-size sets the width in points; data-color sets the icon colour (a CSS colour or var(--name)).
(function () {
  const C = {
    text: '#1D1B2E',
    leafPale: '#E4E2F7',
    leafTurning: '#7BD88F',
    leafTurned: '#1FA85A',
  };
  const FILL = { pale: C.leafPale, turning: C.leafTurning, turned: C.leafTurned, masked: '#D6D6E0' };
  const line = `stroke="${C.text}" stroke-width="2.4" stroke-linecap="round" fill="none"`;
  const FACE = {
    pale: `<path d="M14 23q3 3 6 0M28 23q3 3 6 0" ${line}/><path d="M21 32h6" ${line}/>`,
    turning: `<circle cx="17" cy="24" r="2.4" fill="${C.text}"/><circle cx="31" cy="24" r="2.4" fill="${C.text}"/><path d="M20 30q4 4 8 0" ${line}/>`,
    turned: `<path d="M14 25q3-5 6 0M28 25q3-5 6 0" ${line}/><path d="M19 30h10a5 5 0 0 1-10 0z" fill="${C.text}"/>`,
    // Off: calm closed eyes and a white face mask with ear loops over the mouth.
    masked: `<path d="M14 21q3 3 6 0M28 21q3 3 6 0" ${line}/>` +
      `<path d="M14 28L8 25M34 28L40 25M14 34L9 36M34 34L39 36" stroke="${C.text}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<rect x="14" y="25.5" width="20" height="11" rx="4" fill="#FFFFFF" stroke="${C.text}" stroke-width="2.2"/>` +
      `<path d="M17.5 29.5h13M17.5 32.5h13" stroke="${C.text}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`,
  };
  // Leaf B (chosen for the header): an upright leaf with a pointed tip, tilted 28 degrees to the right, the petiole below.
  // The face is the face of src/Leaf.tsx, scaled 0.82 and centred on the leaf.
  const leaf = (state, size) =>
    `<svg width="${size}" height="${(size * 50) / 48}" viewBox="0 0 48 50">` +
    `<g transform="rotate(28 24 26)">` +
    `<path d="M24 43V47.5" stroke="${C.text}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M24 2C35 10 42 20 41 30C40 38 33 43 24 43C15 43 8 38 7 30C6 20 13 10 24 2Z" fill="${FILL[state]}" stroke="${C.text}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M24 6V11" stroke="${C.text}" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>` +
    `</g>` +
    `<g transform="translate(24 29) scale(.82) translate(-24 -28)">${FACE[state]}</g>` +
    `</svg>`;

  // Icons on a 24 x 24 view box. Line icons: stroke 2, round caps and joins, no fill. The leaf mark and play are filled.
  const ICON = {
    pencil: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></g>`,
    leaf: (c) => `<path d="M6 18C5 10 10 5 19 5C19 14 14 19 6 18Z" fill="${c}"/><path d="M6 18L3 21" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
    plus: (c) => `<g stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M12 5v14M5 12h14"/></g>`,
    play: (c) => `<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`,
    refresh: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></g>`,
    speaker: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/></g>`,
    door: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M11 4H5v16h6"/><path d="M15 8l4 4-4 4"/><path d="M19 12H10"/></g>`,
    gear: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M18.99 10.29 L21.52 10.76 L21.52 13.24 L18.99 13.71 L18.16 15.74 L19.61 17.85 L17.85 19.61 L15.74 18.16 L13.71 18.99 L13.24 21.52 L10.76 21.52 L10.29 18.99 L8.26 18.16 L6.15 19.61 L4.39 17.85 L5.84 15.74 L5.01 13.71 L2.48 13.24 L2.48 10.76 L5.01 10.29 L5.84 8.26 L4.39 6.15 L6.15 4.39 L8.26 5.84 L10.29 5.01 L10.76 2.48 L13.24 2.48 L13.71 5.01 L15.74 5.84 L17.85 4.39 L19.61 6.15 L18.16 8.26Z"/><circle cx="12" cy="12" r="3"/></g>`,
    back: (c) => `<g stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M15 5l-7 7 7 7"/></g>`,
    chevron: (c) => `<g stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M9 5l7 7-7 7"/></g>`,
    trash: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/></g>`,
    sparkle: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15v4M17 17h4"/></g>`,
    book: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></g>`,
    bubble: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></g>`,
    tag: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></g>`,
  };
  const icon = (name, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24">${ICON[name](color)}</svg>`;

  for (const el of document.querySelectorAll('[data-leaf]')) el.innerHTML = leaf(el.dataset.leaf, Number(el.dataset.size || 48));
  for (const el of document.querySelectorAll('[data-icon]')) {
    const color = el.dataset.color ? getComputedStyle(document.documentElement).getPropertyValue(el.dataset.color).trim() || el.dataset.color : C.text;
    el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size || 20), color);
  }
})();
