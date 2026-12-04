// Original capability symbols for Skunkworks. The open frame, paired rails
// and small signal node connect experimentation, learning and delivery.
export const additions = [
  {
    id:'prototype-lab', label:'Prototype lab',
    description:'An open engineering frame around an emerging module: experiment, assemble and validate.',
    icon:'<path d="M7 3H3v4m14-4h4v4M3 17v4h4m10 0h4v-4M8 8h8v8H8zM8 12h8M12 8v8"/>',
    pictogram:'<path d="M30 14H14v16m52-16h16v16M14 66v16h16m36 0h16V66"/><path d="m48 27 22 12v25L48 76 26 64V39l22-12Zm0 25L26 39m22 13 22-13M48 52v24"/><path d="m37 33 22 12v13M37 58l11 6" stroke="#1E6BD0"/><circle cx="74" cy="22" r="4" fill="#F24208" stroke="none"/>',
  },
  {
    id:'guided-learning', label:'Guided learning',
    description:'An open learning path with a connected guidance point for Academy experiences.',
    icon:'<path d="M12 8v13M12 10C9 8 6 8 3 9v10c3-1 6-1 9 1 3-2 6-2 9-1V9c-1-.3-2-.5-3-.5M6 12h3m-3 3h3m6-2h3"/><circle cx="16" cy="4" r="2"/><path d="M16 6v3"/>',
    pictogram:'<path d="M48 39v43M48 44c-10-7-22-9-34-6v36c12-3 24-1 34 6 10-7 22-9 34-6V38c-7-2-14-2-20 0"/><path d="M24 49c5 0 10 1 14 3m-14 9c5 0 10 1 14 3m20-12h14m-14 12h14M48 31V20h18" stroke="#1E6BD0"/><circle cx="72" cy="20" r="6"/><circle cx="72" cy="20" r="2" fill="#F24208" stroke="none"/>',
  },
  {
    id:'cloud-migration', label:'Cloud migration',
    description:'Parallel transfer rails connect existing infrastructure to a cloud destination.',
    icon:'<path d="M8 10H6a3 3 0 0 1 0-6 4 4 0 0 1 7-1 3 3 0 0 1 4 4M4 16h7v5H4zM16 20V10m-3 3 3-3 3 3M20 20v-5"/>',
    pictogram:'<path d="M40 39H27a12 12 0 0 1-1-24 17 17 0 0 1 31-1 12 12 0 0 1 17 14"/><rect x="14" y="55" width="29" height="27" rx="3"/><path d="M14 68h29m-22-6h5m-5 13h5"/><path d="M60 78V40m-8 8 8-8 8 8M77 78V56" stroke="#1E6BD0"/><circle cx="77" cy="48" r="4" fill="#F24208" stroke="none"/>',
  },
  {
    id:'managed-operations', label:'Managed operations',
    description:'A monitored service frame and continuous signal path for dependable operations.',
    icon:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 12h4l2-4 4 7 2-3h6M8 21h8m-4-4v4"/>',
    pictogram:'<rect x="13" y="18" width="70" height="48" rx="4"/><path d="M37 66v14m22-14v14M29 80h38"/><path d="M13 46h16l8-15 15 27 9-12h22" stroke="#1E6BD0"/><circle cx="73" cy="28" r="4" fill="#F24208" stroke="none"/>',
  },
];

export function renderAdditionalAssets(kind) {
  return additions.map(asset => `<article class="asset-card"><div class="asset-preview"><img src="/assets/${kind}/${asset.id}.svg" alt="" loading="lazy"></div><div class="asset-info"><h3>${asset.label}</h3><p>${asset.description}</p><a href="/assets/${kind}/${asset.id}.svg" download>Download ${asset.label} SVG <span aria-hidden="true">↓</span></a></div></article>`).join('');
}

export function renderAsset(asset, kind) {
  const isIcon = kind === 'icons';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${isIcon ? '24 24' : '96 96'}" fill="none" stroke="${isIcon ? 'currentColor' : '#03033A'}" stroke-width="${isIcon ? '1.75' : '2.5'}" stroke-linecap="round" stroke-linejoin="round"><title>${asset.label}</title>${isIcon ? asset.icon : asset.pictogram}</svg>\n`;
}
