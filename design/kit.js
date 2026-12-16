// The drawings of the mocks. The leaf is the one of src/Leaf.tsx; the icons are the reference for src/Icon.tsx.
// An element with data-leaf="pale|turning|turned" gets the leaf, one with data-icon="<name>" gets the icon.
// data-size sets the width in points; data-color sets the icon colour (a CSS colour or var(--name)).
(function () {
  const C = {
    text: '#1D1B2E',
    leafPale: '#E4E2F7',
    leafTurning: '#7BD88F',
    leafTurned: '#1FA85A',
  };
  const FILL = { pale: C.leafPale, turning: C.leafTurning, turned: C.leafTurned };
  const line = `stroke="${C.text}" stroke-width="2.4" stroke-linecap="round" fill="none"`;
  const FACE = {
    pale: `<path d="M14 23q3 3 6 0M28 23q3 3 6 0" ${line}/><path d="M21 32h6" ${line}/>`,
    turning: `<circle cx="17" cy="24" r="2.4" fill="${C.text}"/><circle cx="31" cy="24" r="2.4" fill="${C.text}"/><path d="M20 30q4 4 8 0" ${line}/>`,
    turned: `<path d="M14 25q3-5 6 0M28 25q3-5 6 0" ${line}/><path d="M19 30h10a5 5 0 0 1-10 0z" fill="${C.text}"/>`,
  };
  const leaf = (state, size) =>
    `<svg width="${size}" height="${(size * 50) / 48}" viewBox="0 0 48 50">` +
    `<path d="M24 9C38 9 45 22 38 33C34 39 27 44 24 46C21 44 14 39 10 33C3 22 10 9 24 9Z" fill="${FILL[state]}" stroke="${C.text}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M24 9V3" stroke="${FILL[state]}" stroke-width="3" stroke-linecap="round" fill="none"/>` +
    FACE[state] +
    `</svg>`;

  // Icons on a 24 x 24 view box. Line icons: stroke 2, round caps and joins, no fill. The leaf mark is filled.
  const ICON = {
    pencil: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></g>`,
    leaf: (c) => `<path d="M6 18C5 10 10 5 19 5C19 14 14 19 6 18Z" fill="${c}"/><path d="M6 18L3 21" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
    refresh: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></g>`,
    speaker: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/></g>`,
    door: (c) => `<g stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M11 4H5v16h6"/><path d="M15 8l4 4-4 4"/><path d="M19 12H10"/></g>`,
  };
  const icon = (name, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24">${ICON[name](color)}</svg>`;

  for (const el of document.querySelectorAll('[data-leaf]')) el.innerHTML = leaf(el.dataset.leaf, Number(el.dataset.size || 48));
  for (const el of document.querySelectorAll('[data-icon]')) {
    const color = el.dataset.color ? getComputedStyle(document.documentElement).getPropertyValue(el.dataset.color).trim() || el.dataset.color : C.text;
    el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size || 20), color);
  }
})();
