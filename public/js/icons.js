// Icônes vectorielles détaillées des appareils (SVG → images, dessinées sur le canvas et dans la palette)
const SHADOW = (cy, rx) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="4.5" fill="#0f172a" opacity=".16"/>`;

const SVG = {
  pc: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
<linearGradient id="bz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#454e5e"/><stop offset="1" stop-color="#1b2029"/></linearGradient>
<linearGradient id="sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67d4ff"/><stop offset=".5" stop-color="#2f80ff"/><stop offset="1" stop-color="#2733a8"/></linearGradient>
<linearGradient id="tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f6f9"/><stop offset="1" stop-color="#b6bfcb"/></linearGradient>
<linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3adba"/><stop offset="1" stop-color="#697383"/></linearGradient>
<linearGradient id="kb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#c3cad4"/></linearGradient>
</defs>
${SHADOW(91, 42)}
<rect x="71" y="30" width="21" height="59" rx="3" fill="url(#tw)" stroke="#7d8796"/>
<rect x="74.5" y="35" width="14" height="3.2" rx="1" fill="#8d97a5"/>
<rect x="74.5" y="41" width="14" height="3.2" rx="1" fill="#8d97a5"/>
<circle cx="81.5" cy="80" r="3" fill="#dfe4ea" stroke="#8d97a5"/><circle cx="81.5" cy="80" r="1.2" fill="#22c55e"/>
<rect x="6" y="11" width="64" height="48" rx="4.5" fill="url(#bz)"/>
<rect x="10" y="15" width="56" height="38" rx="1.5" fill="url(#sc)"/>
<rect x="16" y="20" width="24" height="16" rx="1.2" fill="#fff" opacity=".9"/>
<rect x="16" y="20" width="24" height="3.4" rx="1.2" fill="#93c5fd"/>
<rect x="19" y="26" width="15" height="1.6" fill="#cbd5e1"/><rect x="19" y="29.5" width="11" height="1.6" fill="#cbd5e1"/>
<rect x="44" y="28" width="16" height="12" rx="1" fill="#fff" opacity=".55"/>
<rect x="10" y="48.5" width="56" height="4.5" fill="#0b1020" opacity=".5"/>
<circle cx="14" cy="50.8" r="1.4" fill="#60a5fa"/>
<path d="M10 15h32L10 43z" fill="#fff" opacity=".1"/>
<circle cx="38" cy="56.5" r=".9" fill="#94a3b8"/>
<path d="M32 59h12l3 12H29z" fill="url(#st)"/>
<rect x="22" y="71" width="32" height="4" rx="2" fill="#6b7584"/>
<path d="M13 79h46l5 9.5H8z" fill="url(#kb)" stroke="#8d97a5" stroke-linejoin="round"/>
<path d="M15 82h42M13.5 85h45" stroke="#98a2b0" stroke-width="1.6" stroke-dasharray="2.6 1.1"/>
</svg>`,

  laptop: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
<linearGradient id="lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5363"/><stop offset="1" stop-color="#232833"/></linearGradient>
<linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset=".55" stop-color="#6366f1"/><stop offset="1" stop-color="#312e81"/></linearGradient>
<linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#b3bcc8"/></linearGradient>
</defs>
${SHADOW(89, 46)}
<path d="M21 12h58a4.5 4.5 0 0 1 4.5 4.5V63h-67V16.5A4.5 4.5 0 0 1 21 12z" fill="url(#lid)"/>
<rect x="20.5" y="16" width="59" height="43" rx="1.5" fill="url(#scr)"/>
<rect x="26" y="22" width="26" height="17" rx="1.2" fill="#fff" opacity=".9"/>
<rect x="26" y="22" width="26" height="3.5" rx="1.2" fill="#c4b5fd"/>
<rect x="29" y="28.5" width="16" height="1.6" fill="#cbd5e1"/><rect x="29" y="32" width="12" height="1.6" fill="#cbd5e1"/>
<rect x="56" y="34" width="18" height="13" rx="1" fill="#fff" opacity=".5"/>
<path d="M20.5 16h34L20.5 48z" fill="#fff" opacity=".1"/>
<circle cx="50" cy="14" r=".9" fill="#94a3b8"/>
<path d="M14 63h72l10.5 19a3 3 0 0 1-2.7 4.4H6.2A3 3 0 0 1 3.5 82z" fill="url(#base)" stroke="#8d97a5" stroke-linejoin="round"/>
<path d="M19.5 67.5h61M17.5 71.5h65M15.5 75.5h69" stroke="#7d8796" stroke-width="2.2" stroke-dasharray="3.4 1.4"/>
<path d="M41 78.5h18l1.2 5H39.8z" fill="#c9d0da" stroke="#9aa4b2" stroke-width=".8"/>
</svg>`,

  server: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
<linearGradient id="fr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b4658"/><stop offset="1" stop-color="#232b38"/></linearGradient>
<linearGradient id="tp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8391a5"/><stop offset="1" stop-color="#5d6b80"/></linearGradient>
</defs>
${SHADOW(92, 36)}
<path d="M66 15l13-8.5v77L66 92z" fill="#151b25"/>
<path d="M22 15l13-8.5h44L66 15z" fill="url(#tp)"/>
<rect x="22" y="15" width="44" height="77" rx="2" fill="url(#fr)"/>
<g>
<rect x="26" y="20" width="36" height="14" rx="1.5" fill="#2e3847" stroke="#4b5768"/><rect x="29" y="24.5" width="19" height="5" rx="1" fill="#0f141c"/><circle cx="53" cy="27" r="1.7" fill="#22c55e"/><circle cx="58" cy="27" r="1.7" fill="#38bdf8"/>
<rect x="26" y="37.5" width="36" height="14" rx="1.5" fill="#2e3847" stroke="#4b5768"/><rect x="29" y="42" width="19" height="5" rx="1" fill="#0f141c"/><circle cx="53" cy="44.5" r="1.7" fill="#22c55e"/><circle cx="58" cy="44.5" r="1.7" fill="#38bdf8"/>
<rect x="26" y="55" width="36" height="14" rx="1.5" fill="#2e3847" stroke="#4b5768"/><rect x="29" y="59.5" width="19" height="5" rx="1" fill="#0f141c"/><circle cx="53" cy="62" r="1.7" fill="#22c55e"/><circle cx="58" cy="62" r="1.7" fill="#f59e0b"/>
</g>
<path d="M28 75h32M28 78.5h32M28 82h32" stroke="#475569" stroke-width="1.6"/>
<circle cx="58" cy="87.5" r="1.6" fill="#22c55e"/>
<path d="M22 15h20L22 50z" fill="#fff" opacity=".05"/>
</svg>`,

  switch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
<linearGradient id="top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#0d9488"/></linearGradient>
<linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#1e293b"/></linearGradient>
</defs>
${SHADOW(71, 47)}
<path d="M5 44l11-11h79L84 44z" fill="url(#top)"/>
<path d="M84 44l11-11v21L84 65z" fill="#0b5753"/>
<rect x="5" y="44" width="79" height="21" rx="1.6" fill="url(#front)"/>
<rect x="7.5" y="46.5" width="2.6" height="16" rx="1" fill="#14b8a6"/>
<g fill="#0b1220" stroke="#64748b" stroke-width=".7">
<rect x="14" y="51" width="6.4" height="6" rx=".6"/><rect x="22" y="51" width="6.4" height="6" rx=".6"/><rect x="30" y="51" width="6.4" height="6" rx=".6"/><rect x="38" y="51" width="6.4" height="6" rx=".6"/>
<rect x="46" y="51" width="6.4" height="6" rx=".6"/><rect x="54" y="51" width="6.4" height="6" rx=".6"/><rect x="62" y="51" width="6.4" height="6" rx=".6"/><rect x="70" y="51" width="6.4" height="6" rx=".6"/>
</g>
<g fill="#22c55e"><circle cx="17.2" cy="48" r=".9"/><circle cx="25.2" cy="48" r=".9"/><circle cx="33.2" cy="48" r=".9"/><circle cx="49.2" cy="48" r=".9"/><circle cx="65.2" cy="48" r=".9"/></g>
<g fill="#f59e0b"><circle cx="41.2" cy="48" r=".9"/><circle cx="73.2" cy="48" r=".9"/></g>
<circle cx="80" cy="60" r="1.2" fill="#38bdf8"/>
<g stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9">
<path d="M38 36.5h22m-4-2.5l4 2.5-4 2.5"/><path d="M60 40.5H38m4-2.5l-4 2.5 4 2.5"/>
</g>
</svg>`,

  router: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
<linearGradient id="rt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>
<linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#172554"/></linearGradient>
<linearGradient id="an" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#475569"/><stop offset="1" stop-color="#1e293b"/></linearGradient>
</defs>
${SHADOW(80, 44)}
<rect x="20" y="10" width="5" height="38" rx="2.5" fill="url(#an)" transform="rotate(-14 22.5 48)"/>
<rect x="70" y="10" width="5" height="38" rx="2.5" fill="url(#an)" transform="rotate(14 72.5 48)"/>
<path d="M9 54l13-12h66L75 54z" fill="url(#rt)"/>
<path d="M75 54l13-12v18L75 72z" fill="#132a6b"/>
<rect x="9" y="54" width="66" height="18" rx="2" fill="url(#rf)"/>
<g fill="#22c55e"><circle cx="17" cy="63" r="1.5"/><circle cx="23" cy="63" r="1.5"/><circle cx="29" cy="63" r="1.5"/><circle cx="35" cy="63" r="1.5"/></g>
<circle cx="68" cy="63" r="1.7" fill="#38bdf8"/>
<g fill="#0b1220" stroke="#64748b" stroke-width=".6"><rect x="44" y="60" width="5.5" height="5" rx=".5"/><rect x="51.5" y="60" width="5.5" height="5" rx=".5"/><rect x="59" y="60" width="5.5" height="5" rx=".5"/></g>
<g stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".92">
<path d="M37 45l9 3m-3.7-3.6l3.7 3.6-5 1.3"/><path d="M60 51l-9-3m3.7 3.6L51 48l5-1.3"/>
<path d="M41 51.5l7-5m-5 .2l5-.2-1.6 4.6"/><path d="M57 44.5l-7 5m5-.2l-5 .2 1.6-4.6"/>
</g>
</svg>`,
};

export const ICONS = {};
for (const [type, svg] of Object.entries(SVG)) {
  const img = new Image();
  img.src = iconURL(type);
  ICONS[type] = img;
}
export function iconURL(type) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[type]); }

/** Dessine l'icône centrée en (x, y), de côté `size` */
export function drawIcon(ctx, type, x, y, size = 72) {
  const img = ICONS[type];
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
}
