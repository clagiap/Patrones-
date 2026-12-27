function toSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const SVG_PATTERN_ONESIE = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
  <rect width="1200" height="1500" fill="#FFFFFF"/>
  <!-- Outer guide border -->
  <rect x="44" y="44" width="1112" height="1412" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Main front/back body outline -->
  <g transform="translate(150, 175)">
    <!-- Seam allowance dashed -->
    <path d="M 190 40 C 260 120, 440 120, 510 40 L 660 85 C 745 110, 815 170, 875 265 L 740 360 L 690 285 L 690 735 C 690 835, 575 885, 505 975 C 485 1005, 470 1030, 455 1040 L 245 1040 C 230 1030, 215 1005, 195 975 C 125 885, 10 835, 10 735 L 10 285 L -40 360 L -175 265 C -115 170, -45 110, 40 85 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="9 7" stroke-linejoin="round"/>
    <!-- Cut / stitching line solid -->
    <path d="M 205 62 C 272 138, 428 138, 495 62 L 642 106 C 718 130, 782 184, 836 266 L 736 336 L 672 248 L 672 728 C 672 818, 562 868, 492 958 C 472 985, 458 1008, 444 1020 L 256 1020 C 242 1008, 228 985, 208 958 C 138 868, 28 818, 28 728 L 28 248 L -36 336 L -136 266 C -82 184, -18 130, 58 106 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
    <!-- Envelope shoulder overlaps -->
    <path d="M 205 62 C 130 98, 95 162, 85 215" fill="none" stroke="#475569" stroke-width="2.5" stroke-dasharray="7 6"/>
    <path d="M 495 62 C 570 98, 605 162, 615 215" fill="none" stroke="#475569" stroke-width="2.5" stroke-dasharray="7 6"/>
    <!-- Snap buttons at bottom -->
    <circle cx="290" cy="996" r="10" fill="none" stroke="#334155" stroke-width="2.5"/>
    <circle cx="350" cy="996" r="10" fill="none" stroke="#334155" stroke-width="2.5"/>
    <circle cx="410" cy="996" r="10" fill="none" stroke="#334155" stroke-width="2.5"/>
    <!-- Grainline arrow -->
    <line x1="350" y1="680" x2="350" y2="915" stroke="#64748B" stroke-width="2"/>
    <polyline points="340,695 350,680 360,695" fill="none" stroke="#64748B" stroke-width="2"/>
    <polyline points="340,900 350,915 360,900" fill="none" stroke="#64748B" stroke-width="2"/>
  </g>
</svg>
`);

export const SVG_PATTERN_HOODIE = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200" width="1600" height="1200">
  <rect width="1600" height="1200" fill="#FFFFFF"/>
  <rect x="36" y="36" width="1528" height="1128" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Front torso panel -->
  <g transform="translate(90, 170)">
    <path d="M 155 40 C 205 95, 315 95, 365 40 L 490 80 L 490 250 C 460 280, 455 340, 490 385 L 490 790 L 30 790 L 30 385 C 65 340, 60 280, 30 250 L 30 80 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 170 58 C 215 110, 305 110, 350 58 L 470 96 L 470 256 C 440 290, 436 340, 470 378 L 470 768 L 50 768 L 50 378 C 84 340, 80 290, 50 256 L 50 96 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Ribbed hem line -->
    <line x1="50" y1="696" x2="470" y2="696" stroke="#475569" stroke-width="2" stroke-dasharray="8 6"/>
    <!-- Kangaroo pocket -->
    <path d="M 110 515 L 410 515 L 435 605 L 410 696 L 110 696 L 85 605 Z"
          fill="none" stroke="#334155" stroke-width="2.5" stroke-dasharray="6 5"/>
  </g>
  <!-- Hood panel (x2) -->
  <g transform="translate(680, 145)">
    <path d="M 120 420 L 38 420 C 20 260, 45 95, 195 35 C 330 -15, 420 95, 405 260 C 398 335, 340 400, 265 420 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 132 400 L 56 400 C 42 260, 62 112, 200 56 C 318 8, 396 108, 384 256 C 378 320, 326 382, 260 400 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Grainline -->
    <line x1="220" y1="150" x2="220" y2="330" stroke="#64748B" stroke-width="2"/>
    <polyline points="212,164 220,150 228,164" fill="none" stroke="#64748B" stroke-width="2"/>
    <polyline points="212,316 220,330 228,316" fill="none" stroke="#64748B" stroke-width="2"/>
  </g>
  <!-- Sleeve panel (x2) -->
  <g transform="translate(1150, 160)">
    <path d="M 185 30 C 245 30, 300 105, 345 140 L 290 780 L 80 780 L 25 140 C 70 105, 125 30, 185 30 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 185 52 C 236 52, 286 122, 324 154 L 274 758 L 96 758 L 46 154 C 84 122, 134 52, 185 52 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Cuff line -->
    <line x1="90" y1="692" x2="280" y2="692" stroke="#475569" stroke-width="2" stroke-dasharray="8 6"/>
    <line x1="185" y1="220" x2="185" y2="600" stroke="#64748B" stroke-width="2"/>
  </g>
  <!-- Kangaroo pocket cut piece -->
  <g transform="translate(690, 665)">
    <path d="M 60 30 L 320 30 L 350 140 L 320 260 L 60 260 L 30 140 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 74 48 L 306 48 L 332 142 L 306 242 L 74 242 L 48 142 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
  </g>
</svg>
`);

export const SVG_PATTERN_APRON = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
  <rect width="1200" height="1500" fill="#FFFFFF"/>
  <rect x="44" y="44" width="1112" height="1412" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Neck strap -->
  <rect x="190" y="96" width="820" height="60" rx="6" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2" stroke-dasharray="8 6"/>
  <rect x="206" y="108" width="788" height="36" rx="4" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>
  <!-- Apron body -->
  <g transform="translate(210, 210)">
    <path d="M 225 25 L 555 25 C 585 240, 675 385, 795 450 L 795 1060 L -15 1060 L -15 450 C 105 385, 195 240, 225 25 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="9 7"/>
    <path d="M 244 48 L 536 48 C 566 258, 656 404, 772 466 L 772 1036 L 8 1036 L 8 466 C 124 404, 214 258, 244 48 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
    <!-- Pocket guide -->
    <rect x="195" y="595" width="390" height="270" rx="14" fill="#FAFBFD" stroke="#334155" stroke-width="3" stroke-dasharray="8 6"/>
    <line x1="390" y1="595" x2="390" y2="865" stroke="#64748B" stroke-width="2" stroke-dasharray="6 6"/>
  </g>
  <!-- Waist tie straps -->
  <rect x="150" y="1325" width="900" height="58" rx="6" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2" stroke-dasharray="8 6"/>
  <rect x="166" y="1337" width="868" height="34" rx="4" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>
</svg>
`);

export const SVG_PATTERN_RAGDOLL = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1550" width="1200" height="1550">
  <rect width="1200" height="1550" fill="#FFFFFF"/>
  <rect x="44" y="44" width="1112" height="1462" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Head -->
  <g transform="translate(260, 150)">
    <circle cx="170" cy="170" r="158" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <circle cx="170" cy="170" r="140" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
    <!-- Sweet minimal face placement -->
    <circle cx="122" cy="170" r="8" fill="#1E293B"/>
    <circle cx="218" cy="170" r="8" fill="#1E293B"/>
    <circle cx="96" cy="200" r="16" fill="#F1D5D5" opacity="0.8"/>
    <circle cx="244" cy="200" r="16" fill="#F1D5D5" opacity="0.8"/>
    <path d="M 148 212 Q 170 232 192 212" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
  </g>
  <!-- Hair piece / Bonnet -->
  <g transform="translate(680, 175)">
    <path d="M 20 190 C 20 55, 115 10, 210 10 C 305 10, 400 55, 400 190 C 340 130, 280 120, 210 155 C 140 120, 80 130, 20 190 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 42 172 C 46 72, 126 30, 210 30 C 294 30, 374 72, 378 172 C 330 124, 276 108, 210 140 C 144 108, 90 124, 42 172 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
  </g>
  <!-- Torso & Dress -->
  <g transform="translate(410, 540)">
    <path d="M 135 20 L 245 20 L 270 150 L 365 445 C 260 485, 120 485, 15 445 L 110 150 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 148 38 L 232 38 L 254 156 L 342 430 C 250 464, 130 464, 38 430 L 126 156 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
    <line x1="120" y1="185" x2="260" y2="185" stroke="#475569" stroke-width="2" stroke-dasharray="7 5"/>
  </g>
  <!-- Arms -->
  <g transform="translate(150, 575)">
    <rect x="0" y="0" width="128" height="360" rx="64" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <rect x="18" y="18" width="92" height="324" rx="46" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
  </g>
  <g transform="translate(920, 575)">
    <rect x="0" y="0" width="128" height="360" rx="64" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <rect x="18" y="18" width="92" height="324" rx="46" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
  </g>
  <!-- Legs -->
  <g transform="translate(335, 1080)">
    <path d="M 28 20 L 152 20 L 152 260 C 190 270, 210 300, 195 335 C 175 370, 90 365, 36 345 C 15 335, 22 290, 28 260 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 46 38 L 134 38 L 134 268 C 166 276, 184 300, 174 322 C 158 346, 88 346, 48 328 C 36 320, 42 290, 46 268 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
  </g>
  <g transform="translate(650, 1080)">
    <path d="M 152 20 L 28 20 L 28 260 C -10 270, -30 300, -15 335 C 5 370, 90 365, 144 345 C 165 335, 158 290, 152 260 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 134 38 L 46 38 L 46 268 C 14 276, -4 300, 6 322 C 22 346, 92 346, 132 328 C 144 320, 138 290, 134 268 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
  </g>
</svg>
`);

export const SVG_PATTERN_CAT = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1550" width="1200" height="1550">
  <rect width="1200" height="1550" fill="#FFFFFF"/>
  <rect x="44" y="44" width="1112" height="1462" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Cat Head + Pointy Ears -->
  <g transform="translate(275, 165)">
    <path d="M 105 180 L 95 25 C 155 45, 200 85, 230 130 C 285 112, 365 112, 420 130 C 450 85, 495 45, 555 25 L 545 180 C 600 260, 580 390, 495 435 C 400 485, 250 485, 155 435 C 70 390, 50 260, 105 180 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 124 188 L 116 54 C 168 72, 208 106, 236 150 C 292 132, 358 132, 414 150 C 442 106, 482 72, 534 54 L 526 188 C 578 262, 556 376, 482 416 C 392 464, 258 464, 168 416 C 94 376, 72 262, 124 188 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
    <!-- Sleepy cat face -->
    <path d="M 225 268 Q 250 288 275 268" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 375 268 Q 400 288 425 268" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>
    <polygon points="315,305 335,305 325,320" fill="#1E293B"/>
    <path d="M 300 330 Q 325 348 350 330" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
    <!-- Whiskers -->
    <line x1="150" y1="295" x2="225" y2="306" stroke="#64748B" stroke-width="2"/>
    <line x1="145" y1="322" x2="222" y2="322" stroke="#64748B" stroke-width="2"/>
    <line x1="425" y1="306" x2="500" y2="295" stroke="#64748B" stroke-width="2"/>
    <line x1="428" y1="322" x2="505" y2="322" stroke="#64748B" stroke-width="2"/>
  </g>
  <!-- Plush Body -->
  <g transform="translate(360, 680)">
    <path d="M 155 15 L 325 15 C 445 200, 485 450, 420 620 C 370 700, 110 700, 60 620 C -5 450, 35 200, 155 15 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 170 36 L 310 36 C 420 210, 460 442, 400 604 C 355 674, 125 674, 80 604 C 20 442, 60 210, 170 36 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
    <line x1="240" y1="260" x2="240" y2="540" stroke="#64748B" stroke-width="2"/>
  </g>
  <!-- Curved Tail -->
  <g transform="translate(865, 745)">
    <path d="M 45 45 C 145 25, 225 120, 210 280 C 200 390, 140 500, 155 565 L 40 565 C 20 480, 95 360, 100 260 C 106 170, 80 120, 15 110 Z"
          fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M 52 64 C 134 50, 204 134, 192 276 C 182 382, 122 486, 134 544 L 58 544 C 42 468, 112 358, 118 260 C 122 178, 92 132, 32 104 Z"
          fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
  </g>
  <!-- Paws -->
  <g transform="translate(125, 780)">
    <rect x="0" y="0" width="142" height="230" rx="71" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <rect x="20" y="20" width="102" height="190" rx="51" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
  </g>
  <g transform="translate(125, 1070)">
    <rect x="0" y="0" width="142" height="230" rx="71" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>
    <rect x="20" y="20" width="102" height="190" rx="51" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
  </g>
</svg>
`);

export const SVG_PATTERN_TOTEBAG = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
  <rect width="1200" height="1500" fill="#FFFFFF"/>
  <rect x="44" y="44" width="1112" height="1412" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Handles / Straps -->
  <path d="M 380 420 L 380 215 C 380 90, 820 90, 820 215 L 820 420" fill="none" stroke="#1E293B" stroke-width="44" stroke-linecap="butt"/>
  <path d="M 380 420 L 380 215 C 380 90, 820 90, 820 215 L 820 420" fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="butt"/>
  <path d="M 380 420 L 380 215 C 380 90, 820 90, 820 215 L 820 420" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="7 6"/>
  <!-- Bag Body Panel -->
  <rect x="195" y="400" width="810" height="920" rx="14" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="9 7"/>
  <rect x="220" y="425" width="760" height="870" rx="8" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
  <!-- Top hem stitching -->
  <line x1="220" y1="490" x2="980" y2="490" stroke="#475569" stroke-width="2" stroke-dasharray="8 6"/>
  <!-- Boxed corner cut guides -->
  <rect x="220" y="1215" width="80" height="80" fill="none" stroke="#64748B" stroke-width="2" stroke-dasharray="5 5"/>
  <rect x="900" y="1215" width="80" height="80" fill="none" stroke="#64748B" stroke-width="2" stroke-dasharray="5 5"/>
  <!-- Printable central zone guide -->
  <rect x="295" y="555" width="610" height="585" rx="8" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="8 8"/>
</svg>
`);

export const SVG_PATTERN_PILLOW = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200">
  <rect width="1200" height="1200" fill="#FFFFFF"/>
  <!-- Outer cut line -->
  <rect x="76" y="76" width="1048" height="1048" rx="18" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="10 8"/>
  <!-- Inner seam line -->
  <rect x="116" y="116" width="968" height="968" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
  <!-- Decorative inner border -->
  <rect x="156" y="156" width="888" height="888" rx="6" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="6 6"/>
  <!-- Corner notch ticks -->
  <line x1="600" y1="60" x2="600" y2="116" stroke="#334155" stroke-width="2.5"/>
  <line x1="600" y1="1084" x2="600" y2="1140" stroke="#334155" stroke-width="2.5"/>
  <line x1="60" y1="600" x2="116" y2="600" stroke="#334155" stroke-width="2.5"/>
  <line x1="1084" y1="600" x2="1140" y2="600" stroke="#334155" stroke-width="2.5"/>
</svg>
`);

export const SVG_PATTERN_PENNANT = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
  <rect width="1200" height="1500" fill="#FFFFFF"/>
  <rect x="44" y="44" width="1112" height="1412" fill="none" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="10 8"/>
  <!-- Garland cord line -->
  <line x1="120" y1="190" x2="1080" y2="190" stroke="#94A3B8" stroke-width="3" stroke-dasharray="8 6"/>
  <!-- Single big pennant cutting template -->
  <g transform="translate(175, 190)">
    <polygon points="0,0 850,0 425,1120" fill="#FAFBFD" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="10 8" stroke-linejoin="round"/>
    <polygon points="36,28 814,28 425,1064" fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
    <!-- Top fold line -->
    <line x1="36" y1="120" x2="814" y2="120" stroke="#475569" stroke-width="2.5" stroke-dasharray="9 6"/>
    <!-- Punch holes -->
    <circle cx="115" cy="74" r="14" fill="none" stroke="#334155" stroke-width="3"/>
    <circle cx="735" cy="74" r="14" fill="none" stroke="#334155" stroke-width="3"/>
  </g>
</svg>
`);

export const SVG_PATTERN_GIFTBOX = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1200" width="1500" height="1200">
  <rect width="1500" height="1200" fill="#FFFFFF"/>
  <!-- Dieline box cross net -->
  <!-- Solid cut edges, dashed fold lines -->
  <g transform="translate(170, 90)">
    <!-- Glue flap left -->
    <polygon points="0,330 65,290 65,730 0,690" fill="#F8FAFC" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Side Left -->
    <rect x="65" y="290" width="230" height="440" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
    <!-- Front Main Face -->
    <rect x="295" y="290" width="370" height="440" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
    <!-- Side Right -->
    <rect x="665" y="290" width="230" height="440" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
    <!-- Back Face -->
    <rect x="895" y="290" width="260" height="440" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
    <!-- Top Lid Flap -->
    <path d="M 295 290 L 295 60 C 295 30, 325 10, 355 10 L 605 10 C 635 10, 665 30, 665 60 L 665 290" fill="#FAFBFD" stroke="#1E293B" stroke-width="3.5"/>
    <path d="M 295 85 L 665 85" stroke="#64748B" stroke-width="2.5" stroke-dasharray="8 6"/>
    <!-- Top Dust Flaps -->
    <polygon points="65,290 85,120 275,120 295,290" fill="#F8FAFC" stroke="#1E293B" stroke-width="3.5"/>
    <polygon points="665,290 685,120 875,120 895,290" fill="#F8FAFC" stroke="#1E293B" stroke-width="3.5"/>
    <!-- Bottom Flaps -->
    <polygon points="65,730 85,900 275,900 295,730" fill="#F8FAFC" stroke="#1E293B" stroke-width="3.5"/>
    <rect x="295" y="730" width="370" height="260" fill="#FAFBFD" stroke="#1E293B" stroke-width="3.5"/>
    <polygon points="665,730 685,900 875,900 895,730" fill="#F8FAFC" stroke="#1E293B" stroke-width="3.5"/>
    <!-- Internal fold lines (dashed over white) -->
    <line x1="65" y1="290" x2="65" y2="730" stroke="#2555E6" stroke-width="2.5" stroke-dasharray="9 7"/>
    <line x1="295" y1="290" x2="295" y2="730" stroke="#2555E6" stroke-width="2.5" stroke-dasharray="9 7"/>
    <line x1="665" y1="290" x2="665" y2="730" stroke="#2555E6" stroke-width="2.5" stroke-dasharray="9 7"/>
    <line x1="895" y1="290" x2="895" y2="730" stroke="#2555E6" stroke-width="2.5" stroke-dasharray="9 7"/>
    <line x1="65" y1="290" x2="895" y2="290" stroke="#2555E6" stroke-width="2.5" stroke-dasharray="9 7"/>
    <line x1="65" y1="730" x2="895" y2="730" stroke="#2555E6" stroke-width="2.5" stroke-dasharray="9 7"/>
  </g>
</svg>
`);
