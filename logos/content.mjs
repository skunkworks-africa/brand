export const logoFamilies = [
  {id:'wordmark', label:'Logo + SKUNKWORKS', tag:''},
  {id:'africa', label:'Skunkworks Africa', tag:'AFRICA'},
  {id:'academy', label:'Skunkworks Academy', tag:'ACADEMY'},
  {id:'digital', label:'Skunkworks Digital', tag:'DIGITAL'},
];

export const logoVariants = logoFamilies.flatMap(family =>
  ['horizontal','stacked'].flatMap(layout => ['black','white'].map(colour => ({
    ...family, layout, colour, filename:`skunkworks-${family.id}-${layout}-${colour}`,
  }))),
);

export function renderLogoLibrary() {
  return `<nav class="logo-jumps" aria-label="Logo combinations">${logoFamilies.map(f => `<a href="#${f.id}">${f.label}</a>`).join('')}<a href="#github-lockup">Skunkworks + GitHub</a></nav>` +
    logoFamilies.map(family => `<section class="doc-section" id="${family.id}"><h2>${family.label}</h2><p>${family.tag ? `The master mark and SKUNKWORKS name, with ${family.tag} as a separate division or region label.` : 'The master mark paired with the SKUNKWORKS name, without a division label.'}</p><div class="logo-grid lockup-grid">${logoVariants.filter(v => v.id === family.id).map(v => {
      const title = `${v.layout === 'horizontal' ? 'Horizontal' : 'Stacked'} / ${v.colour === 'black' ? 'Dark' : 'Light'}`;
      const name = `SKUNKWORKS${v.tag ? ` ${v.tag}` : ''} — ${v.layout}, ${v.colour}`;
      return `<article class="logo-card ${v.colour === 'black' ? 'light' : 'dark'}"><img class="logo-lockup" src="/assets/logos/${v.filename}.svg" alt="${name}" loading="lazy"><h3>${title}</h3><p>For ${v.colour === 'black' ? 'light' : 'dark'} surfaces. Transparent background.</p><div class="logo-actions"><a href="/assets/logos/${v.filename}.svg" download aria-label="Download SVG: ${name}">Download SVG</a><button type="button" hidden data-logo-png="/assets/logos/${v.filename}.svg" aria-label="Download PNG: ${name}">Download PNG</button></div></article>`;
    }).join('')}</div></section>`).join('') +
    `<section class="doc-section" id="github-lockup"><h2>Skunkworks + GitHub</h2><p>A visual lockup concept pairing the Skunkworks mark with GitHub’s Octocat.</p><div class="logo-grid"><article class="logo-card light"><img src="/assets/logos/skunkworks-github-lockup-concept.png" alt="Skunkworks mark plus GitHub Octocat, shown on a light background" loading="lazy"><h3>Default placement / light background</h3><p>AI-generated concept. Verify the marks against the original master assets before production use; the image is not a vector master. The lockup does not establish or imply a partnership or endorsement.</p><div class="logo-actions"><a href="/assets/logos/skunkworks-github-lockup-concept.png" download>Download PNG concept</a></div></article></div><p>Keep the marks proportionate, retain clear space and use GitHub branding only in accordance with its <a href="https://github.com/logos">brand guidelines</a>.</p></section><p class="caption">SVG files include the original master artwork and editable name and label text. The supplied master SVG contains raster artwork; these combinations are not fully vector. PNG downloads are rendered at 2× the SVG size with a transparent background.</p><p id="logo-download-status" role="status" aria-live="polite"></p>`;
}
