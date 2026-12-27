import { DEFAULT_IMAGE_ADJUSTMENTS, PatternDocument, ThemePalette } from '../types/magico';

export const DOLL_OUTFIT_URL = '/src/assets/images/doll_outfit_hero_1798377041751.jpg';

export const THEME_PALETTES: ThemePalette[] = [
  {
    id: 'sage',
    name: 'Verde salvia',
    primary: '#527360',
    secondary: '#C8A97E',
    pageBg: '#FFFFFF',
    surfaceBg: '#F4F7F4',
    textColor: '#243028',
    mutedText: '#5F6F64',
  },
  {
    id: 'rose',
    name: 'Rosa empolvado',
    primary: '#B96B70',
    secondary: '#D9B39E',
    pageBg: '#FFFFFF',
    surfaceBg: '#FAF3F3',
    textColor: '#362426',
    mutedText: '#7A5E62',
  },
  {
    id: 'honey',
    name: 'Miel y arena',
    primary: '#A87439',
    secondary: '#7C8A6D',
    pageBg: '#FFFDF9',
    surfaceBg: '#FAF4EA',
    textColor: '#33281D',
    mutedText: '#786652',
  },
  {
    id: 'nordic',
    name: 'Azul nórdico',
    primary: '#426482',
    secondary: '#C49A6C',
    pageBg: '#FFFFFF',
    surfaceBg: '#F1F5F8',
    textColor: '#1E2A36',
    mutedText: '#5B6D7E',
  },
  {
    id: 'lavender',
    name: 'Lavanda suave',
    primary: '#72608C',
    secondary: '#C69BA3',
    pageBg: '#FFFFFF',
    surfaceBg: '#F6F3FA',
    textColor: '#292136',
    mutedText: '#6A5E7A',
  },
  {
    id: 'mono',
    name: 'Blanco y negro',
    primary: '#222222',
    secondary: '#71717A',
    pageBg: '#FFFFFF',
    surfaceBg: '#F4F4F5',
    textColor: '#18181B',
    mutedText: '#52525B',
  },
];

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function cloneDoc(doc: PatternDocument, overrides?: Partial<PatternDocument>): PatternDocument {
  return {
    ...JSON.parse(JSON.stringify(doc)),
    ...overrides,
  };
}

export function createStarterDocuments(): PatternDocument[] {
  const now = Date.now();
  return [
    {
      id: 'tpl-ropa-muneco',
      title: 'Cárdigan y Vestido de Muñeco',
      subtitle: 'Conjunto desmontable para muñecos de 22–28 cm',
      author: 'Tu Taller Artesanal',
      category: 'Ropa',
      specs: {
        size: '22–28 cm',
        difficulty: 'Media',
        duration: '4 horas',
        hook: '3.0 mm',
      },
      theme: { ...THEME_PALETTES[1] },
      fontStyle: 'editorial',
      fontSize: 'normal',
      layout: 'classic',
      show: {
        heroImage: true,
        specs: true,
        materials: true,
        abbreviations: true,
        instructions: true,
        diagram: false,
        notes: true,
        footer: true,
      },
      heroImage: DOLL_OUTFIT_URL,
      heroCaption: 'Cárdigan en crema con botones y vestido rosa empolvado',
      heroAdjustments: {
        ...DEFAULT_IMAGE_ADJUSTMENTS,
        recolorFrom: '#C28E94',
        recolorTo: '#426482',
        recolorTolerance: 42,
      },
      diagramImage: '',
      diagramTitle: 'Esquema de la prenda',
      diagramCaption: '',
      diagramAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
      materials: [
        { id: 'rm1', name: 'Lana fina color crema', detail: '40 g (cárdigan)', color: '#ECE5D8' },
        { id: 'rm2', name: 'Tela lino rosa', detail: '25 × 40 cm (vestido)', color: '#C9969B' },
        { id: 'rm3', name: 'Puntilla de algodón', detail: '60 cm (cuello y bajo)', color: '#F5EFE6' },
        { id: 'rm4', name: 'Botones mini', detail: '6 unidades de 8 mm', color: '#BA8F63' },
      ],
      abbreviations: [
        { id: 'ra1', code: 'cad', meaning: 'Cadeneta' },
        { id: 'ra2', code: 'mpa', meaning: 'Medio punto alto' },
        { id: 'ra3', code: 'pb', meaning: 'Punto bajo' },
        { id: 'ra4', code: 'aum', meaning: 'Aumento' },
      ],
      sections: [
        {
          id: 'rs1',
          title: 'Cárdigan (Cuerpo y Mangas)',
          note: 'Se teje de arriba hacia abajo en una sola pieza',
          rows: [
            { id: 'rr1', round: 'Hil 1', instruction: 'Hacer 26 cad. Empezar en la 2.ª cad: 25 pb.', stitches: '25' },
            { id: 'rr2', round: 'Hil 2', instruction: '4 pb, aum, 4 pb, aum, 5 pb, aum, 4 pb, aum, 4 pb.', stitches: '29' },
            { id: 'rr3', round: 'Hil 3–6', instruction: 'Aumentar 4 p. en cada hilera en los ángulos raglán.', stitches: '45' },
            { id: 'rr4', round: 'Hil 7', instruction: 'Separar mangas saltando 9 p. a cada lado con 3 cad.', stitches: '33' },
            { id: 'rr5', round: 'Hil 8–13', instruction: 'Tejer mpa recto hasta el largo deseado.', stitches: '33' },
          ],
        },
        {
          id: 'rs2',
          title: 'Vestido de Lino',
          note: 'Costura francesa o zig-zag fino',
          rows: [
            { id: 'rr6', round: 'Paso 1', instruction: 'Cortar cuerpo delantero, 2 piezas traseras y falda 45 × 12 cm.', stitches: '—' },
            { id: 'rr7', round: 'Paso 2', instruction: 'Fruncir la falda hasta igualar la cintura del cuerpo y unir.', stitches: '—' },
            { id: 'rr8', round: 'Paso 3', instruction: 'Coser puntilla en el cuello y bajo. Añadir 2 botones atrás.', stitches: '—' },
          ],
        },
      ],
      notes:
        'Para tejer la misma prenda en otro muñeco más grande, solo añade 4 cadenetas iniciales y comprueba el contorno del pecho antes de separar las mangas.',
      footerText: 'Colección de ropa para muñecos · Patrón editable',
      updatedAt: now - 1000 * 60 * 30,
    },
    {
      id: 'tpl-subir-patron',
      title: 'Mi Patrón Personalizado',
      subtitle: 'Sube tu patrón, cambia los colores y adapta las indicaciones',
      author: 'Tu Nombre o Marca',
      category: 'Amigurumi',
      specs: {
        size: 'A medida',
        difficulty: 'Fácil',
        duration: '—',
        hook: '—',
      },
      theme: { ...THEME_PALETTES[3] },
      fontStyle: 'modern',
      fontSize: 'normal',
      layout: 'pattern-focus',
      show: {
        heroImage: false,
        specs: true,
        materials: true,
        abbreviations: false,
        instructions: true,
        diagram: true,
        notes: true,
        footer: true,
      },
      heroImage: '',
      heroCaption: '',
      heroAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
      diagramImage: '',
      diagramTitle: 'Patrón subido',
      diagramCaption: 'Usa «Imágenes → Subir imagen» para añadir tu lámina o patrón y modificar sus colores.',
      diagramAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
      materials: [
        { id: 'pm1', name: 'Material principal', detail: 'Cantidad o medida', color: '#426482' },
        { id: 'pm2', name: 'Color secundario', detail: 'Detalles o contraste', color: '#C49A6C' },
      ],
      abbreviations: [],
      sections: [
        {
          id: 'ps1',
          title: 'Instrucciones adaptadas',
          note: 'Edita cada fila directamente o añade más secciones',
          rows: [
            { id: 'pr1', round: 'Paso 1', instruction: 'Describe aquí la primera indicación o vuelta.', stitches: '—' },
            { id: 'pr2', round: 'Paso 2', instruction: 'Indica los cambios de color o medidas ajustadas.', stitches: '—' },
          ],
        },
      ],
      notes: 'Escribe aquí tus notas, cambios de talla o equivalencias de color.',
      footerText: 'Adaptado y exportado en alta resolución',
      updatedAt: now - 1000 * 60 * 60,
    },
  ];
}
