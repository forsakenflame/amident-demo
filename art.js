/* =====================================================================
   РИСУНКИ AmiDent (всё векторное, без картинок)
   implantSVG — имплант: винт, абатмент, коронка
   docSVG     — врачи в стиле старой рисованной анимации (заглушки)
   icon       — значки услуг для калькулятора
   ===================================================================== */
window.AMI_ART = (() => {
  let uid = 0;

  /* ---------- Имплант ---------- */
  const CROWN = 'M96 170 C78 152 62 120 62 86 C62 50 78 22 106 18 C122 16 134 28 150 28 C166 28 178 16 194 18 C222 22 238 50 238 86 C238 120 222 152 204 170 C184 184 116 184 96 170 Z';
  const BODY = 'M110 230 L190 230 L180 350 Q150 386 120 350 Z';
  const BODY_WIDE = 'M105 244 L195 244 L185 349 Q150 390 115 349 Z';
  const PITCH = 15;

  function implantSVG(viewBox) {
    const u = 'm' + (++uid);
    let threads = '';
    for (let y = 196; y <= 410; y += PITCH) {
      // гребень резьбы светлый, впадина тёмная
      threads += `<path d="M84 ${y} L216 ${y + 9}" stroke="#d4dae3" stroke-width="9"/>` +
                 `<path d="M84 ${y - 3.2} L216 ${y + 5.8}" stroke="#ffffff" stroke-width="2" opacity=".9"/>` +
                 `<path d="M84 ${y + 6.4} L216 ${y + 15.4}" stroke="#4f5970" stroke-width="2.6" opacity=".85"/>`;
    }
    return `
<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <defs>
    <radialGradient id="${u}cr" cx=".36" cy=".28" r=".85">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".34" stop-color="#f4f7fb"/>
      <stop offset=".66" stop-color="#d9e0eb"/><stop offset="1" stop-color="#a9b5c9"/>
    </radialGradient>
    <linearGradient id="${u}warm" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".6" stop-color="#f1e6d6" stop-opacity="0"/><stop offset="1" stop-color="#efe2cf" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="${u}low" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".5" stop-color="#b6c2d5" stop-opacity="0"/><stop offset="1" stop-color="#b6c2d5" stop-opacity=".55"/>
    </linearGradient>
    <linearGradient id="${u}ti" x1="0" x2="1">
      <stop offset="0" stop-color="#76819a"/><stop offset=".26" stop-color="#d3d9e3"/>
      <stop offset=".42" stop-color="#f5f7fa"/><stop offset=".68" stop-color="#a5aebe"/>
      <stop offset="1" stop-color="#626e86"/>
    </linearGradient>
    <linearGradient id="${u}cyl" x1="0" x2="1">
      <stop offset="0" stop-color="#3d4760" stop-opacity=".55"/><stop offset=".22" stop-color="#3d4760" stop-opacity="0"/>
      <stop offset=".7" stop-color="#3d4760" stop-opacity="0"/><stop offset="1" stop-color="#3d4760" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="${u}sh" x1="0" x2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${u}cc"><path d="${CROWN}"/></clipPath>
    <clipPath id="${u}bw"><path d="${BODY_WIDE}"/></clipPath>
    <filter id="${u}b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="${u}b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>

  <g class="pt pt--screw">
    <path d="${BODY}" fill="url(#${u}ti)"/>
    <g clip-path="url(#${u}bw)">
      <g class="thr">${threads}</g>
      <rect x="96" y="226" width="108" height="170" fill="url(#${u}cyl)"/>
      <path d="M134 238 L131 352" stroke="#fff" stroke-width="7" opacity=".45" filter="url(#${u}b3)"/>
    </g>
    <ellipse cx="150" cy="231" rx="41" ry="5.5" fill="#c9d0db"/>
    <ellipse cx="150" cy="231" rx="13" ry="2.6" fill="#59647a"/>
  </g>

  <g class="pt pt--abut">
    <path d="M127 148 L173 148 L179 208 L121 208 Z" fill="url(#${u}ti)"/>
    <path d="M125 166 H175 M123 182 H177 M122 196 H178" stroke="#8c96a8" stroke-width="1.3" opacity=".7"/>
    <path d="M110 205 H190 Q197 205 197 212 V220 Q197 227 190 227 H110 Q103 227 103 220 V212 Q103 205 110 205 Z" fill="url(#${u}ti)"/>
    <path d="M110 210 H190" stroke="#fff" stroke-width="1.6" opacity=".75" stroke-linecap="round"/>
  </g>

  <g class="pt pt--crown">
    <path d="${CROWN}" fill="url(#${u}cr)"/>
    <g clip-path="url(#${u}cc)">
      <path d="${CROWN}" fill="url(#${u}low)"/>
      <path d="${CROWN}" fill="url(#${u}warm)"/>
      <ellipse cx="236" cy="112" rx="34" ry="80" fill="#8796b2" opacity=".7" filter="url(#${u}b6)"/>
      <ellipse cx="160" cy="190" rx="80" ry="22" fill="#8a99b4" opacity=".6" filter="url(#${u}b6)"/>
      <path d="M78 40 C92 22 112 18 130 28 M170 28 C188 18 208 22 222 40" stroke="#e3ebf6" stroke-width="5" fill="none" opacity=".9" filter="url(#${u}b3)"/>
      <path d="M110 38 C128 58 172 58 190 38" stroke="#a9b6cc" stroke-width="12" fill="none" opacity=".5" filter="url(#${u}b6)"/>
      <path d="M126 46 C138 56 162 56 174 46" stroke="#c3ccda" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="98" cy="86" rx="16" ry="42" fill="#fff" opacity=".9" filter="url(#${u}b6)"/>
      <path d="${CROWN}" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>
      <rect class="shine" x="-60" y="-20" width="70" height="230" fill="url(#${u}sh)" transform="translate(-200 0) rotate(18 150 100)" opacity="0"/>
    </g>
    <path d="M86 72 C82 90 84 110 90 126" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".95"/>
    <ellipse cx="114" cy="30" rx="10" ry="4" fill="#fff" opacity=".95" filter="url(#${u}b3)"/>
  </g>
</svg>`;
  }

  /* положение винта: y сдвиг; резьба стоит на месте относительно экрана —
     так глаз видит, что винт крутится, а не просто едет */
  function setScrew(svg, y) {
    const s = svg.querySelector('.pt--screw');
    const thr = svg.querySelector('.thr');
    s.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
    const off = ((-y % PITCH) + PITCH) % PITCH;
    thr.setAttribute('transform', `translate(0 ${(off - PITCH).toFixed(2)})`);
  }

  /* ---------- Врачи: старая рисованная анимация ---------- */
  const INK = '#2b1b14';
  function docSVG(o, id) {
    const u = 'd' + id;
    const sk = o.skin, sh = o.skinShade, hr = o.hair, hs = o.hairShade;
    const line = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;

    const HAIR = {
      // зачёс назад, 50-е
      swoop: {
        back: '',
        front: `<path d="M70 126 C62 84 86 58 122 58 C154 58 174 80 170 122 C166 106 158 94 148 90 C136 100 110 104 86 96 C78 104 74 114 70 126 Z" fill="${hr}" ${line}/>
                <path d="M96 70 C112 62 136 62 152 70" stroke="${hs}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      },
      // короткая стрижка
      short: {
        back: '',
        front: `<path d="M72 118 C68 84 92 64 122 64 C152 64 174 84 168 118 C164 100 150 88 120 88 C96 88 80 100 72 118 Z" fill="${hr}" ${line}/>
                <path d="M104 72 C116 68 132 68 144 72" stroke="${hs}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      },
      // каре
      bob: {
        back: `<path d="M64 152 C56 96 84 64 120 64 C156 64 184 96 176 152 C172 166 160 168 156 160 L84 160 C80 168 68 166 64 152 Z" fill="${hr}" ${line}/>`,
        front: `<path d="M74 134 C70 96 92 72 122 72 C150 72 172 94 168 132 C160 110 146 98 132 96 C118 106 96 106 84 100 C78 110 76 122 74 134 Z" fill="${hr}" ${line}/>
                <path d="M100 82 C116 76 136 78 150 88" stroke="${hs}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      },
      // пучок
      bun: {
        back: `<circle cx="120" cy="58" r="21" fill="${hr}" ${line}/><path d="M108 50 C114 44 126 44 132 50" stroke="${hs}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
        front: `<path d="M70 128 C66 92 88 70 120 70 C152 70 174 92 170 128 C164 106 150 94 132 90 C120 98 96 102 80 98 C74 108 72 118 70 128 Z" fill="${hr}" ${line}/>
                <path d="M92 84 C108 76 130 76 146 84" stroke="${hs}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      },
    }[o.style];

    const lashes = o.lashes
      ? `<path d="M90 121 l-5 -4 M134 121 l-2 -6 M150 121 l5 -4 M106 121 l2 -6" ${line} stroke-width="2.2"/>` : '';
    const glasses = o.glasses
      ? `<g fill="none" ${line}><circle cx="102" cy="129" r="15"/><circle cx="138" cy="129" r="15"/><path d="M117 128 Q120 124 123 128 M87 126 L72 122 M153 126 L168 122"/></g>
         <path d="M92 120 Q96 116 100 118" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>` : '';
    const stache = o.stache
      ? `<path d="M106 156 C112 150 118 152 120 156 C122 152 128 150 134 156 C128 160 122 158 120 156 C118 158 112 160 106 156 Z" fill="${hr}" ${line} stroke-width="2"/>` : '';
    const lips = o.lips ? '#c4554e' : '#8a3b33';

    return `<svg viewBox="0 0 240 300" aria-hidden="true" class="toon">
  <defs>
    <radialGradient id="${u}bg" cx=".5" cy=".38" r=".75">
      <stop offset="0" stop-color="${o.bgLight}"/><stop offset="1" stop-color="${o.bg}"/>
    </radialGradient>
    <filter id="${u}gr" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="table" tableValues="0 .16"/></feComponentTransfer>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
  </defs>
  <rect width="240" height="300" fill="url(#${u}bg)"/>
  <path d="M0 236 C60 222 180 226 240 238 V300 H0 Z" fill="${o.bg}" opacity=".55"/>
  <rect width="240" height="300" fill="#000" filter="url(#${u}gr)"/>

  <!-- плечи и форма -->
  <path d="M26 302 C28 252 62 224 120 222 C178 224 212 252 214 302 Z" fill="${o.coat}" ${line}/>
  <path d="M168 236 C192 248 206 270 208 302 L178 302 C180 276 176 254 168 236 Z" fill="${o.coatShade}"/>
  <path d="M40 270 C52 254 64 246 78 240" stroke="#fff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>
  <path d="M98 196 C100 210 98 220 94 228 L120 252 L146 228 C140 220 138 210 140 196 Z" fill="${sk}" ${line}/>
  <path d="M100 196 C110 210 130 212 140 198 C138 206 138 212 139 218 C128 222 112 220 101 214 Z" fill="${sh}"/>
  <path d="M98 196 C100 210 98 220 94 228 M146 228 C140 220 138 210 140 196" fill="none" ${line}/>
  <path d="M96 228 L120 252 L144 228" fill="none" ${line}/>
  <path d="M90 224 L120 256 L150 224" fill="none" stroke="${o.trim}" stroke-width="5" stroke-linejoin="round"/>
  ${o.badge ? `<rect x="150" y="262" width="30" height="10" rx="3" fill="#f4efe6" ${line} stroke-width="2"/>` : ''}

  <!-- голова (наклоняется при наведении) -->
  <g transform="translate(120 206) scale(1.12) translate(-120 -196)"><g class="toon__head">
    ${HAIR.back}
    <ellipse cx="72" cy="136" rx="9" ry="12" fill="${sk}" ${line}/>
    <ellipse cx="168" cy="136" rx="9" ry="12" fill="${sk}" ${line}/>
    <path d="M120 76 C153 76 170 100 170 130 C170 164 148 192 120 194 C92 192 70 164 70 130 C70 100 87 76 120 76 Z" fill="${sk}" ${line}/>
    <path d="M160 112 C170 140 162 172 136 190 C156 186 172 162 170 130 C170 124 166 116 160 112 Z" fill="${sh}"/>
    <path d="M120 76 C153 76 170 100 170 130 C170 164 148 192 120 194 C92 192 70 164 70 130 C70 100 87 76 120 76 Z" fill="none" ${line}/>
    <ellipse cx="94" cy="154" rx="10" ry="6" fill="#e8806f" opacity=".42"/>
    <ellipse cx="146" cy="154" rx="10" ry="6" fill="#e8806f" opacity=".42"/>
    ${HAIR.front}
    <g class="toon__brows">
      <path d="M90 110 Q101 103 112 108" stroke="${hr}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M128 108 Q139 103 150 110" stroke="${hr}" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>
    <g class="toon__eyes">
      <ellipse cx="102" cy="130" rx="8.5" ry="11" fill="#fff" ${line} stroke-width="2"/>
      <ellipse cx="138" cy="130" rx="8.5" ry="11" fill="#fff" ${line} stroke-width="2"/>
      <ellipse cx="104" cy="133" rx="4.6" ry="6.4" fill="${INK}"/>
      <ellipse cx="140" cy="133" rx="4.6" ry="6.4" fill="${INK}"/>
      <circle cx="106" cy="129.5" r="1.9" fill="#fff"/><circle cx="142" cy="129.5" r="1.9" fill="#fff"/>
      <path d="M92 123 Q102 113 112 122 M128 122 Q138 113 148 123" ${line} stroke-width="3.2" fill="none"/>
    </g>
    ${lashes}
    <path d="M119 140 Q126 150 118 153" ${line} stroke-width="2.2" fill="none"/>
    ${stache}
    <path d="M104 163 Q120 182 136 163 Q120 170 104 163 Z" fill="${lips}" ${line} stroke-width="2.2"/>
    <path d="M107 164.5 Q120 170 133 164.5 L132 168 Q120 173 108 168 Z" fill="#fff"/>
    ${glasses}
  </g></g>
</svg>`;
  }


  /* ---------- «Для всей семьи»: фарфоровые коронки на тёмном ---------- */
  function crownG(u, tr) {
    return `<g transform="${tr}">
      <ellipse cx="150" cy="196" rx="86" ry="10" fill="#000" opacity=".35" filter="url(#${u}b6)"/>
      <path d="${CROWN}" fill="url(#${u}cr)"/>
      <g clip-path="url(#${u}cc)">
        <path d="${CROWN}" fill="url(#${u}low)"/>
        <ellipse cx="236" cy="112" rx="34" ry="80" fill="#6f7f9e" opacity=".75" filter="url(#${u}b6)"/>
        <ellipse cx="160" cy="190" rx="80" ry="22" fill="#6f7f9e" opacity=".6" filter="url(#${u}b6)"/>
        <path d="M110 38 C128 58 172 58 190 38" stroke="#a9b6cc" stroke-width="12" fill="none" opacity=".5" filter="url(#${u}b6)"/>
        <path d="M126 46 C138 56 162 56 174 46" stroke="#c3ccda" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
        <ellipse cx="98" cy="86" rx="16" ry="42" fill="#fff" opacity=".9" filter="url(#${u}b6)"/>
        <ellipse cx="250" cy="120" rx="18" ry="60" fill="#5d86ff" opacity=".35" filter="url(#${u}b6)"/>
      </g>
      <path d="M86 72 C82 90 84 110 90 126" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".95"/>
      <ellipse cx="114" cy="30" rx="10" ry="4" fill="#fff" opacity=".95" filter="url(#${u}b3)"/>
    </g>`;
  }
  function familySVG(kind) {
    const u = 'f' + (++uid);
    const kid = kind === 'kid';
    const teeth = kid
      ? crownG(u, 'translate(36 112) scale(.62)') + crownG(u, 'translate(184 156) scale(.4)')
      : crownG(u, 'translate(47 100) scale(.75)');
    return `<svg viewBox="0 0 320 320" aria-hidden="true" class="fam__svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="${u}bg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#22396e"/><stop offset=".6" stop-color="#13254b"/><stop offset="1" stop-color="#0a1735"/></radialGradient>
    <radialGradient id="${u}glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6f8dff" stop-opacity=".35"/><stop offset="1" stop-color="#6f8dff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}cr" cx=".36" cy=".28" r=".85">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".34" stop-color="#f4f7fb"/>
      <stop offset=".66" stop-color="#d9e0eb"/><stop offset="1" stop-color="#97a5be"/>
    </radialGradient>
    <linearGradient id="${u}low" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".5" stop-color="#b6c2d5" stop-opacity="0"/><stop offset="1" stop-color="#8f9db6" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="${u}fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="${u}cc"><path d="${CROWN}"/></clipPath>
    <filter id="${u}b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="${u}b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <rect width="320" height="320" fill="url(#${u}bg)"/>
  <circle cx="160" cy="150" r="130" fill="url(#${u}glow)"/>
  <rect x="0" y="232" width="320" height="88" fill="url(#${u}fl)"/>
  <path d="M0 232 H320" stroke="#fff" stroke-opacity=".12"/>
  <g class="fam__teeth">${teeth}</g>
</svg>`;
  }

  /* ---------- Значки услуг (24×24, линия) ---------- */
  const ICONS = {
    kit:   '<path d="M7 3.5c1.6-1.2 3.3-1 5 0 1.7-1 3.4-1.2 5 0 1.8 1.4 1.6 4.6.4 7.4H6.6C5.4 8.1 5.2 4.9 7 3.5Z"/><path d="M9 11h6M9.6 13.6h4.8M10 16.2h4M10.6 18.8h2.8"/>',
    imp:   '<path d="M8 4h8M8.4 7.2h7.2M8.8 10.4h6.4M9.3 13.6h5.4M9.8 16.8h4.4M11 20h2"/><path d="M8 4l2 16M16 4l-2 16"/>',
    crimp: '<path d="M6.5 4c1.8-1.3 3.7-1.1 5.5 0 1.8-1.1 3.7-1.3 5.5 0 2 1.6 1.8 5.4.4 8.5H6.1C4.7 9.4 4.5 5.6 6.5 4Z"/><path d="M10 12.5v3h4v-3M9 15.5h6M10 18h4M10.6 20.5h2.8"/>',
    crz:   '<path d="M6 5c2-1.5 4-1.2 6 0 2-1.2 4-1.5 6 0 2.4 1.9 2 6.6.4 10.6-.8 2.1-2 4.4-3.4 4.4-1.8 0-1.6-4-3-4s-1.2 4-3 4c-1.4 0-2.6-2.3-3.4-4.4C4 11.6 3.6 6.9 6 5Z"/><path d="M8.6 7.6c.9 1 2.2 1.4 3.4 1.4"/>',
    crm:   '<path d="M6 5c2-1.5 4-1.2 6 0 2-1.2 4-1.5 6 0 2.4 1.9 2 6.6.4 10.6-.8 2.1-2 4.4-3.4 4.4-1.8 0-1.6-4-3-4s-1.2 4-3 4c-1.4 0-2.6-2.3-3.4-4.4C4 11.6 3.6 6.9 6 5Z"/><path d="M6.4 12.5h11.2"/>',
    car:   '<path d="M6 5c2-1.5 4-1.2 6 0 2-1.2 4-1.5 6 0 2.4 1.9 2 6.6.4 10.6-.8 2.1-2 4.4-3.4 4.4-1.8 0-1.6-4-3-4s-1.2 4-3 4c-1.4 0-2.6-2.3-3.4-4.4C4 11.6 3.6 6.9 6 5Z"/><circle cx="14.2" cy="9" r="1.6"/>',
    can:   '<path d="M6 5c2-1.5 4-1.2 6 0 2-1.2 4-1.5 6 0 2.4 1.9 2 6.6.4 10.6-.8 2.1-2 4.4-3.4 4.4-1.8 0-1.6-4-3-4s-1.2 4-3 4c-1.4 0-2.6-2.3-3.4-4.4C4 11.6 3.6 6.9 6 5Z"/><path d="M10 9.5l-.8 8M14 9.5l.8 8"/>',
    hyg:   '<path d="M6 7c2-1.5 4-1.2 6 0 2-1.2 4-1.5 6 0 2.4 1.9 2 6.6.4 10.6-.8 2.1-2 4.4-3.4 4.4-1.8 0-1.6-4-3-4s-1.2 4-3 4c-1.4 0-2.6-2.3-3.4-4.4C4 13.6 3.6 8.9 6 7Z"/><path d="M19 1.5v3M17.5 3h3M4.5 1.8v2.4M3.3 3h2.4"/>',
  };
  const icon = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[id] || ICONS.car}</svg>`;

  return { implantSVG, setScrew, docSVG, familySVG, icon, PITCH };
})();
