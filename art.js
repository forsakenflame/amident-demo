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
  const PITCH = 15;
  /* Винт рисуется заново в каждом кадре: спиральная резьба (каждый виток —
     полвитка спереди, от левого края к правому, на полшага ниже) и режущие
     канавки у кончика, которые поворачиваются вместе с винтом. */
  const CX = 150, TOP = 232, TIP = 384;
  const rc = (y) => y < 352 ? 33 - (y - TOP) * 0.075 : 24 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 352) / 32, 2)));
  const ro = (y) => (y < 244 ? 0 : y < 262 ? (y - 244) / 18 : y > 356 ? Math.max(0, 1 - (y - 356) / 12) : 1) * 8 + rc(y);
  let core = `M${CX - 33} ${TOP}`;
  for (let y = TOP; y <= TIP; y += 4) core += ` L${(CX + rc(y)).toFixed(1)} ${y}`;
  for (let y = TIP; y >= TOP; y -= 4) core += ` L${(CX - rc(y)).toFixed(1)} ${y}`;
  const CORE = core + ' Z';
  let env = `M${CX - 34} ${TOP}`;
  for (let y = TOP; y <= TIP; y += 3) env += ` L${(CX + ro(y) + 1.5).toFixed(1)} ${y}`;
  for (let y = TIP; y >= TOP; y -= 3) env += ` L${(CX - ro(y) - 1.5).toFixed(1)} ${y}`;
  const ENV = env + ' Z';

  // один виток спереди: θ от −90° до 90°, лёгкий прогиб вниз — смотрим чуть сверху
  function crest(y0, dy, a0 = -Math.PI / 2, a1 = Math.PI / 2) {
    let d = '';
    for (let i = 0; i <= 14; i++) {
      const th = a0 + (a1 - a0) * i / 14;
      const y = y0 + PITCH * (th + Math.PI / 2) / (2 * Math.PI);
      const r = ro(y);
      if (r < rc(y) + 0.5) continue;
      d += (d ? ' L' : 'M') + (CX + r * Math.sin(th)).toFixed(1) + ' ' + (y + 3.4 * Math.cos(th) + dy).toFixed(1);
    }
    return d;
  }
  // y — сдвиг винта вниз; резьба стоит в «кости» на месте, поворот = 2π·y/шаг
  function screwParts(u, y) {
    let thr = '';
    const off = ((-y % PITCH) + PITCH) % PITCH;
    for (let y0 = 240 + off - PITCH; y0 < 368; y0 += PITCH) {
      const a = crest(y0, 0);
      if (!a) continue;
      thr += `<path d="${crest(y0, 5.2)}" stroke="#1f2740" stroke-width="4.4" opacity=".55"/>` +
             `<path d="${crest(y0, 2.6)}" stroke="#56617a" stroke-width="3" opacity=".7"/>` +
             `<path d="${a}" stroke="url(#${u}tc)" stroke-width="5.2"/>` +
             `<path d="${crest(y0, -1.8)}" stroke="#eef2f7" stroke-width="1.2" opacity=".8"/>` +
             `<path d="${crest(y0, -1.4, -1.25, -0.15)}" stroke="#fff" stroke-width="2.2"/>`;
    }
    // четыре режущие канавки у кончика
    const rot = 2 * Math.PI * y / PITCH;
    let flu = '';
    for (let j = 0; j < 4; j++) {
      const pts = [], wid = [];
      for (let yy = 314; yy <= 378; yy += 4) {
        const a = rot + j * Math.PI / 2 + (yy - 314) * 0.016;
        const c = Math.cos(a);
        if (c < 0.05) { if (pts.length) break; continue; }
        pts.push([CX + rc(yy) * Math.sin(a), yy]); wid.push((2 + 13 * c) * Math.min(1, (yy - 310) / 16) * (rc(yy) / 30));
      }
      if (pts.length < 3) continue;
      const L = pts.map(([x, yy], i) => `${(x - wid[i] / 2).toFixed(1)} ${yy}`);
      const R = pts.map(([x, yy], i) => `${(x + wid[i] / 2).toFixed(1)} ${yy}`).reverse();
      flu += `<path d="M${L.join(' L')} L${R.join(' L')} Z" fill="url(#${u}fl)"/>` +
             `<path d="M${pts.map(([x, yy], i) => `${(x + wid[i] / 2 + .6).toFixed(1)} ${yy}`).join(' L')}" stroke="#fff" stroke-width="1.3" opacity=".8" fill="none"/>`;
    }
    return { thr, flu };
  }

  /* Коронка-моляр (по референсу): один цельный силуэт — сверху видны четыре
     бугорка (задние выглядывают), спереди две выпуклые доли; форму задают
     мягкие тени-складки и глянцевые блики, а не отдельные контуры. */
  const MOLAR = 'M118 184 C96 176 66 150 62 112 C58 86 60 64 72 52 C76 32 102 16 122 22 C134 26 144 36 150 44 C156 36 166 22 184 20 C202 18 222 30 228 52 C240 66 244 90 238 114 C232 150 206 176 184 184 C166 190 136 190 118 184 Z';
  function molar(u) {
    const B = (n) => `filter="url(#${u}${n})"`;
    return `
    <defs>
      <radialGradient id="${u}mg" cx=".34" cy=".3" r=".95">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#f8f9fa"/>
        <stop offset=".6" stop-color="#e2e6ec"/><stop offset=".85" stop-color="#b9c2d1"/><stop offset="1" stop-color="#8e9ab1"/>
      </radialGradient>
      <radialGradient id="${u}sss" cx=".5" cy=".92" r=".5"><stop offset="0" stop-color="#f2e2c9" stop-opacity=".45"/><stop offset="1" stop-color="#f2e2c9" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}dome" cx=".42" cy=".38" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <clipPath id="${u}cc"><path d="${MOLAR}"/></clipPath>
    </defs>
    <path d="${MOLAR}" fill="url(#${u}mg)"/>
    <g clip-path="url(#${u}cc)">
      <path d="${MOLAR}" fill="url(#${u}sss)"/>
      <!-- жевательная ямка между бугорками и бороздки -->
      <ellipse cx="150" cy="54" rx="44" ry="13" fill="#9aa6bc" opacity=".55" ${B('b6')}/>
      <path d="M150 38 C149 48 151 58 150 70" stroke="#7f8ca8" stroke-width="5" fill="none" opacity=".55" ${B('b3')}/>
      <path d="M108 52 C124 58 138 56 150 56 C162 56 176 58 192 52" stroke="#8592ad" stroke-width="4" fill="none" opacity=".45" ${B('b3')}/>
      <!-- задние бугорки отделены от передних мягкой тенью -->
      <path d="M74 58 C94 46 122 44 146 54 M154 54 C178 44 206 46 226 58" stroke="#7f8ca8" stroke-width="5" fill="none" opacity=".6" ${B('b3')}/>
      <!-- борозда между двумя передними долями -->
      <path d="M150 48 C148 90 150 140 152 184" stroke="#7d8aa6" stroke-width="10" fill="none" opacity=".5" ${B('b6')}/>
      <path d="M150 74 C149 100 150 130 151 160" stroke="#8a97b0" stroke-width="3" fill="none" opacity=".45" ${B('b1')}/>
      <!-- купола передних бугорков -->
      <ellipse cx="104" cy="74" rx="40" ry="30" fill="url(#${u}dome)"/>
      <ellipse cx="196" cy="74" rx="40" ry="30" fill="url(#${u}dome)" opacity=".8"/>
      <path d="M66 98 C84 108 122 110 146 98" stroke="#8592ad" stroke-width="5" fill="none" opacity=".45" ${B('b3')}/>
      <path d="M154 98 C178 110 216 108 234 98" stroke="#8592ad" stroke-width="5" fill="none" opacity=".5" ${B('b3')}/>
      <!-- выпуклость передних бугорков: полутень под ними -->
      <path d="M64 108 C86 116 120 116 146 106 M154 106 C180 116 214 116 236 108" stroke="#a3aec2" stroke-width="10" fill="none" opacity=".35" ${B('b6')}/>
      <!-- тень справа и у шейки -->
      <ellipse cx="248" cy="118" rx="30" ry="84" fill="#6d7b98" opacity=".55" ${B('b6')}/>
      <ellipse cx="150" cy="198" rx="74" ry="22" fill="#6d7b98" opacity=".6" ${B('b6')}/>
      <!-- глянец: блики на бугорках и долях -->
      <ellipse cx="100" cy="66" rx="20" ry="10" fill="#fff" opacity=".95" ${B('b3')} transform="rotate(-24 100 66)"/>
      <ellipse cx="192" cy="64" rx="17" ry="8" fill="#fff" opacity=".75" ${B('b3')} transform="rotate(-16 192 64)"/>
      <ellipse cx="114" cy="32" rx="10" ry="4.5" fill="#fff" opacity=".9" ${B('b1')} transform="rotate(-12 114 32)"/>
      <ellipse cx="184" cy="30" rx="9" ry="4" fill="#fff" opacity=".7" ${B('b1')}/>
      <ellipse cx="98" cy="128" rx="20" ry="40" fill="#fff" opacity=".7" ${B('b6')}/>
      <path d="M80 104 C76 126 82 148 94 164" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".95" ${B('b1')}/>
      <path d="M174 110 C170 132 174 150 182 164" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5" ${B('b3')}/>
      <path d="M230 74 C240 100 238 132 224 158" stroke="#fff" stroke-width="2.2" fill="none" opacity=".55" ${B('b1')}/>
      <rect class="shine" x="-60" y="-20" width="70" height="230" fill="url(#${u}sh)" transform="translate(-200 0) rotate(18 150 100)" opacity="0"/>
    </g>
    <circle cx="94" cy="60" r="2.4" fill="#fff"/>
    <circle cx="82" cy="112" r="2" fill="#fff" opacity=".9"/>`;
  }

  function implantSVG(viewBox) {
    const u = 'm' + (++uid);
    const sp = screwParts(u, 0);
    // микрорезьба на полированной шейке: кольца, не спираль
    let micro = '';
    for (const y of [239, 243.5, 248]) {
      const r = rc(y) + 0.6;
      micro += `<path d="M${CX - r} ${y} Q${CX} ${y + 6.4} ${CX + r} ${y}" stroke="#2f3850" stroke-width="1.5" opacity=".55" fill="none"/>` +
               `<path d="M${CX - r} ${y + 1.6} Q${CX} ${y + 8} ${CX + r} ${y + 1.6}" stroke="#fff" stroke-width="1" opacity=".8" fill="none"/>`;
    }
    // кольцевые проточки на абатменте
    let grooves = '';
    for (const y of [162, 175, 188]) {
      const w = 22 + (y - 146) * 0.09;
      grooves += `<path d="M${150 - w} ${y} Q150 ${y + 4.5} ${150 + w} ${y}" stroke="#4d5870" stroke-width="1.6" fill="none" opacity=".75"/>` +
                 `<path d="M${150 - w} ${y + 1.8} Q150 ${y + 6.3} ${150 + w} ${y + 1.8}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".9"/>`;
    }
    return `
<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <defs>
    <!-- цирконий: чуть тёплый белый, плотная тень снизу и справа -->
    <radialGradient id="${u}cr" cx=".34" cy=".3" r=".9">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#fbfaf7"/>
      <stop offset=".55" stop-color="#e4e8ef"/><stop offset=".8" stop-color="#b8c2d3"/><stop offset="1" stop-color="#8592ad"/>
    </radialGradient>
    <linearGradient id="${u}low" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".55" stop-color="#9aa7bf" stop-opacity="0"/><stop offset="1" stop-color="#8794ae" stop-opacity=".6"/>
    </linearGradient>
    <linearGradient id="${u}occ" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e8ef"/>
    </linearGradient>
    <!-- зеркальный титан: светлое «небо», тёмная полоса «горизонта», отражённый низ -->
    <linearGradient id="${u}ti" x1="0" x2="1">
      <stop offset="0" stop-color="#55607a"/><stop offset=".14" stop-color="#9aa4b7"/>
      <stop offset=".27" stop-color="#f3f6fa"/><stop offset=".34" stop-color="#ffffff"/>
      <stop offset=".4" stop-color="#7c879e"/><stop offset=".47" stop-color="#b9c1cf"/>
      <stop offset=".66" stop-color="#e6eaf0"/><stop offset=".84" stop-color="#8d97ab"/>
      <stop offset="1" stop-color="#4d586f"/>
    </linearGradient>
    <linearGradient id="${u}tiV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#1f2740" stop-opacity=".35"/>
    </linearGradient>
    <linearGradient id="${u}cyl" x1="0" x2="1">
      <stop offset="0" stop-color="#2a3350" stop-opacity=".6"/><stop offset=".2" stop-color="#2a3350" stop-opacity="0"/>
      <stop offset=".72" stop-color="#2a3350" stop-opacity="0"/><stop offset="1" stop-color="#2a3350" stop-opacity=".65"/>
    </linearGradient>
    <linearGradient id="${u}sh" x1="0" x2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${u}fl" x1="0" x2="1"><stop offset="0" stop-color="#232b45" stop-opacity=".9"/><stop offset="1" stop-color="#7d889f" stop-opacity=".75"/></linearGradient>
    <linearGradient id="${u}tc" gradientUnits="userSpaceOnUse" x1="106" x2="194">
      <stop offset="0" stop-color="#717c94"/><stop offset=".24" stop-color="#dfe4ec"/>
      <stop offset=".36" stop-color="#ffffff"/><stop offset=".44" stop-color="#9aa4b8"/>
      <stop offset=".64" stop-color="#d5dbe4"/><stop offset="1" stop-color="#5d6880"/>
    </linearGradient>
    <!-- шероховатая (пескоструй) поверхность винта -->
    <pattern id="${u}rg" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
      <circle cx="1" cy="1.2" r=".6" fill="#1f2740" opacity=".35"/><circle cx="3.6" cy="2.4" r=".5" fill="#fff" opacity=".55"/>
      <circle cx="2.1" cy="4.1" r=".45" fill="#1f2740" opacity=".25"/><circle cx="4.4" cy="4.6" r=".35" fill="#fff" opacity=".4"/>
    </pattern>
    <clipPath id="${u}bw"><path d="${ENV}"/></clipPath>
    <filter id="${u}b6" filterUnits="userSpaceOnUse" x="40" y="0" width="220" height="400"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="${u}b3" filterUnits="userSpaceOnUse" x="40" y="0" width="220" height="400"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="${u}b1" filterUnits="userSpaceOnUse" x="40" y="0" width="220" height="400"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>

  <g class="pt pt--screw" data-u="${u}">
    <path d="${CORE}" fill="url(#${u}ti)"/>
    <g clip-path="url(#${u}bw)">
      <rect x="100" y="252" width="100" height="140" fill="url(#${u}rg)" opacity=".4"/>
      <g class="thr" fill="none" stroke-linecap="round" stroke-linejoin="round">${sp.thr}</g>
      <g class="flu">${sp.flu}</g>
      <rect x="100" y="232" width="100" height="20" fill="url(#${u}tiV)"/>
      ${micro}
      <path d="${ENV}" fill="url(#${u}cyl)"/>
      <path d="M131 236 L134 356" stroke="#fff" stroke-width="5" opacity=".3" filter="url(#${u}b3)"/>
    </g>
    <!-- платформа: полированный край и шестигранник внутри -->
    <ellipse cx="150" cy="232" rx="34" ry="5.4" fill="url(#${u}ti)"/>
    <ellipse cx="150" cy="231.4" rx="30" ry="4.2" fill="#dfe4eb"/>
    <path d="M141 231.4 L145.5 229 H154.5 L159 231.4 L154.5 233.8 H145.5 Z" fill="#3a4360"/>
    <path d="M145.5 233.8 H154.5 L159 231.4" stroke="#8d97ab" stroke-width=".8" fill="none"/>
  </g>

  <g class="pt pt--abut">
    <!-- столбик с плоской гранью против проворота -->
    <path d="M128 146 L172 146 L177.5 207 L122.5 207 Z" fill="url(#${u}ti)"/>
    <path d="M141 147 L159 147 L161 206 L139 206 Z" fill="#fff" opacity=".22"/>
    <path d="M141 147 L139 206 M159 147 L161 206" stroke="#fff" stroke-width=".9" opacity=".6"/>
    <path d="M128 146 L172 146 L177.5 207 L122.5 207 Z" fill="url(#${u}cyl)"/>
    ${grooves}
    <!-- фаска сверху и отверстие под винт -->
    <ellipse cx="150" cy="146" rx="22" ry="4" fill="#eef1f5"/>
    <ellipse cx="150" cy="146" rx="22" ry="4" fill="none" stroke="#9aa4b7" stroke-width=".8"/>
    <ellipse cx="150" cy="146.2" rx="7.5" ry="2.1" fill="#2f3850"/>
    <!-- расширение у десны: зеркальная «юбка» -->
    <path d="M122.5 206 C118 212 106 213 104 219 C106 227 122 230 150 230 C178 230 194 227 196 219 C194 213 182 212 177.5 206 Z" fill="url(#${u}ti)"/>
    <path d="M122.5 206 C118 212 106 213 104 219 C106 227 122 230 150 230 C178 230 194 227 196 219 C194 213 182 212 177.5 206 Z" fill="url(#${u}tiV)"/>
    <path d="M108 216 C118 211 132 210 150 210 C168 210 182 211 192 216" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85"/>
    <path d="M106 222 C120 228 180 228 194 222" stroke="#3b4560" stroke-width="1.2" fill="none" opacity=".5"/>
  </g>

  <g class="pt pt--crown">${molar(u)}</g>
</svg>`;
  }

  /* положение винта: y сдвиг; резьба стоит на месте относительно экрана —
     так глаз видит, что винт крутится, а не просто едет */
  function setScrew(svg, y) {
    const g = svg.querySelector('.pt--screw');
    g.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
    const sp = screwParts(g.dataset.u, y);
    g.querySelector('.thr').innerHTML = sp.thr;
    g.querySelector('.flu').innerHTML = sp.flu;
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
