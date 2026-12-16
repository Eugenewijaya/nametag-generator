import type { NametagTheme, PrintConfig } from '../types/nametag';

export const NAMETAG_THEMES: NametagTheme[] = [
  // === 4 EXACT REFERENCE PDF TEMPLATE THEMES ===
  {
    id: 'backpack',
    name: 'Tas Sekolah Ungu',
    category: 'template',
    frameColor: '#8B69B0',
    innerBg: '#FFFFFF',
    innerBorderColor: '#4EB7CC',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Pencils & ruler peeking out -->
      <rect x="24" y="10" width="8" height="24" rx="1.5" transform="rotate(-18 28 22)" fill="#FBBF24" stroke="#1E1B18" stroke-width="2.2"/>
      <rect x="46" y="10" width="7" height="24" rx="1.5" transform="rotate(20 49 22)" fill="#F97316" stroke="#1E1B18" stroke-width="2.2"/>
      <polygon points="35,9 41,24 31,24" fill="#60A5FA" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="52" cy="14" r="4" fill="#F43F5E" stroke="#1E1B18" stroke-width="2"/>
      <!-- Side notebook -->
      <rect x="11" y="25" width="12" height="16" rx="2" transform="rotate(-14 17 33)" fill="#67E8F9" stroke="#1E1B18" stroke-width="2.2"/>
      <!-- Top handle -->
      <path d="M32 27 C32 20 48 20 48 27" fill="none" stroke="#1E1B18" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Side pockets -->
      <rect x="16" y="47" width="8" height="17" rx="3.5" fill="#F97316" stroke="#1E1B18" stroke-width="2.3"/>
      <rect x="56" y="47" width="8" height="17" rx="3.5" fill="#F97316" stroke="#1E1B18" stroke-width="2.3"/>
      <!-- Main backpack body -->
      <rect x="20" y="26" width="40" height="44" rx="12" fill="#8B69B0" stroke="#1E1B18" stroke-width="2.5"/>
      <!-- Front pocket -->
      <rect x="24" y="47" width="32" height="20" rx="6" fill="#F59E0B" stroke="#1E1B18" stroke-width="2.3"/>
      <line x1="27" y1="53" x2="53" y2="53" stroke="#1E1B18" stroke-width="2" stroke-linecap="round"/>
      <rect x="37" y="51" width="6" height="5" rx="1.5" fill="#FEF08A" stroke="#1E1B18" stroke-width="1.8"/>
      <!-- Kawaii face -->
      <circle cx="33" cy="38" r="2.2" fill="#1E1B18"/>
      <circle cx="47" cy="38" r="2.2" fill="#1E1B18"/>
      <ellipse cx="29" cy="41" rx="2.6" ry="1.4" fill="#F9A8D4"/>
      <ellipse cx="51" cy="41" rx="2.6" ry="1.4" fill="#F9A8D4"/>
      <path d="M37 40 Q40 43.5 43 40" fill="none" stroke="#1E1B18" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'pencil-cup',
    name: 'Wadah Pensil Merah',
    category: 'template',
    frameColor: '#E73B27',
    innerBg: '#FFFFFF',
    innerBorderColor: '#F19BA3',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Colored pencils sticking up -->
      <g stroke="#1E1B18" stroke-width="2" stroke-linejoin="round">
        <rect x="19" y="21" width="8" height="24" fill="#EF4444"/>
        <polygon points="19,21 23,11 27,21" fill="#FDE68A"/>
        <polygon points="21.7,14.5 23,11 24.3,14.5" fill="#EF4444"/>

        <rect x="28" y="17" width="8" height="28" fill="#F97316"/>
        <polygon points="28,17 32,7 36,17" fill="#FDE68A"/>
        <polygon points="30.7,10.5 32,7 33.3,10.5" fill="#F97316"/>

        <rect x="37" y="19" width="8" height="26" fill="#22C55E"/>
        <polygon points="37,19 41,9 45,19" fill="#FDE68A"/>
        <polygon points="39.7,12.5 41,9 42.3,12.5" fill="#22C55E"/>

        <rect x="46" y="16" width="8" height="29" fill="#3B82F6"/>
        <polygon points="46,16 50,6 54,16" fill="#FDE68A"/>
        <polygon points="48.7,9.5 50,6 51.3,9.5" fill="#3B82F6"/>

        <rect x="54" y="22" width="7" height="23" fill="#A855F7"/>
        <polygon points="54,22 57.5,13 61,22" fill="#FDE68A"/>
        <polygon points="56.4,16 57.5,13 58.6,16" fill="#A855F7"/>
      </g>
      <!-- Yellow smiling cup -->
      <path d="M17 37 H63 L59 64 C58.3 69 54 72 48 72 H32 C26 72 21.7 69 21 64 Z" fill="#FACC15" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="15" y="34" width="50" height="6" rx="3" fill="#FDE047" stroke="#1E1B18" stroke-width="2.3"/>
      <!-- Winking kawaii face -->
      <circle cx="31" cy="53" r="2.6" fill="#1E1B18"/>
      <path d="M46 53 Q49 49.5 52 53" fill="none" stroke="#1E1B18" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="26" cy="57" rx="3" ry="1.6" fill="#FB7185"/>
      <ellipse cx="54" cy="57" rx="3" ry="1.6" fill="#FB7185"/>
      <path d="M36 55 Q40 60 44 55" fill="none" stroke="#1E1B18" stroke-width="2.3" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'paper-plane',
    name: 'Pesawat Kertas Pink',
    category: 'template',
    frameColor: '#FDBEB8',
    innerBg: '#FFFFFF',
    innerBorderColor: '#18181B',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Dotted flight loop trail -->
      <path d="M10 66 C16 74 31 73 35 63 C38 56 32 52 28 56 C24 60 31 66 42 54 C46 49 47 45 48 42" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2.5 5"/>
      <!-- Paper plane wings -->
      <polygon points="71,14 19,35 37,43" fill="#FECDD3" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="71,14 37,43 45,56" fill="#FB7185" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="71,14 45,56 59,49" fill="#FDA4AF" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="37,43 45,56 49,47" fill="#E11D48" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      <!-- Sparkle accent -->
      <path d="M22 16 L24 21 L29 23 L24 25 L22 30 L20 25 L15 23 L20 21 Z" fill="#FDE047" stroke="#1E1B18" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'happy-pencil',
    name: 'Pensil Ceria Kuning',
    category: 'template',
    frameColor: '#F6BA3D',
    innerBg: '#FFFFFF',
    innerBorderColor: '#F5AA1B',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Cute little arms & legs -->
      <path d="M35 55 L29 67" stroke="#1E1B18" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M44 58 L41 70" stroke="#1E1B18" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="27" cy="68" rx="4" ry="2.2" fill="#1E1B18"/>
      <ellipse cx="40" cy="71" rx="4" ry="2.2" fill="#1E1B18"/>
      <path d="M26 39 Q19 42 18 35" fill="none" stroke="#1E1B18" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M48 31 Q56 26 57 32" fill="none" stroke="#1E1B18" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Tilted pencil body -->
      <g transform="rotate(42 40 40)">
        <!-- Pink eraser -->
        <rect x="30" y="7" width="20" height="12" rx="4" fill="#F472B6" stroke="#1E1B18" stroke-width="2.4"/>
        <!-- Metal ferrule -->
        <rect x="30" y="17" width="20" height="7" fill="#CBD5E1" stroke="#1E1B18" stroke-width="2.3"/>
        <line x1="30" y1="20.5" x2="50" y2="20.5" stroke="#64748B" stroke-width="1.5"/>
        <!-- Yellow barrel -->
        <rect x="30" y="24" width="20" height="33" fill="#FACC15" stroke="#1E1B18" stroke-width="2.4"/>
        <line x1="36.5" y1="24" x2="36.5" y2="57" stroke="#EAB308" stroke-width="1.6"/>
        <line x1="43.5" y1="24" x2="43.5" y2="57" stroke="#EAB308" stroke-width="1.6"/>
        <!-- Wood cone -->
        <polygon points="30,57 50,57 40,73" fill="#FDE68A" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Graphite tip -->
        <polygon points="36.5,67 43.5,67 40,73" fill="#1E1B18"/>
        <!-- Kawaii face -->
        <circle cx="35.5" cy="39" r="2" fill="#1E1B18"/>
        <circle cx="44.5" cy="39" r="2" fill="#1E1B18"/>
        <ellipse cx="33" cy="42.5" rx="2.1" ry="1.2" fill="#FB7185"/>
        <ellipse cx="47" cy="42.5" rx="2.1" ry="1.2" fill="#FB7185"/>
        <path d="M37.5 42 Q40 45 42.5 42" fill="none" stroke="#1E1B18" stroke-width="1.9" stroke-linecap="round"/>
      </g>
    </svg>`,
  },

  // === 8 ADDITIONAL PLAYFUL KIDS NAMETAG THEMES ===
  {
    id: 'space-rocket',
    name: 'Roket Angkasa Biru',
    category: 'kids',
    frameColor: '#3B82F6',
    innerBg: '#FFFFFF',
    innerBorderColor: '#93C5FD',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Stars -->
      <circle cx="15" cy="18" r="2.5" fill="#FACC15"/>
      <circle cx="66" cy="24" r="2.2" fill="#FACC15"/>
      <circle cx="62" cy="60" r="2" fill="#93C5FD"/>
      <g transform="rotate(35 40 40)">
        <!-- Flame -->
        <path d="M33 58 Q40 76 47 58 Z" fill="#F97316" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
        <path d="M36 58 Q40 69 44 58 Z" fill="#FDE047"/>
        <!-- Side fins -->
        <path d="M29 44 L19 57 L31 55 Z" fill="#EF4444" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M51 44 L61 57 L49 55 Z" fill="#EF4444" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Body -->
        <path d="M40 8 C50 18 52 36 50 56 H30 C28 36 30 18 40 8 Z" fill="#F8FAFC" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Red nose cone -->
        <path d="M40 8 C45 13 48 19 49 24 H31 C32 19 35 13 40 8 Z" fill="#EF4444" stroke="#1E1B18" stroke-width="2.2"/>
        <!-- Window -->
        <circle cx="40" cy="36" r="7.5" fill="#38BDF8" stroke="#1E1B18" stroke-width="2.3"/>
        <circle cx="37.5" cy="33.5" r="2" fill="#FFFFFF"/>
      </g>
    </svg>`,
  },
  {
    id: 'happy-dino',
    name: 'Dino Lucu Hijau',
    category: 'kids',
    frameColor: '#34B37E',
    innerBg: '#FFFFFF',
    innerBorderColor: '#86EFAC',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Back spikes -->
      <polygon points="27,21 21,15 32,16" fill="#FACC15" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="22,31 14,27 24,25" fill="#FACC15" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="19,43 11,41 21,37" fill="#FACC15" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>
      <!-- Tail & Body -->
      <path d="M12 58 C18 58 22 50 24 38 C26 24 34 15 47 16 C59 17 65 25 64 34 C63 40 56 42 50 42 C53 47 55 56 54 64 H45 V57 H35 V64 H25 C20 64 14 62 12 58 Z" fill="#4ADE80" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Belly patch -->
      <path d="M46 43 C51 47 51 56 48 61 H38 C39 54 40 46 46 43 Z" fill="#DCFCE7"/>
      <!-- Tiny arm -->
      <path d="M49 46 C55 46 57 49 55 51" fill="none" stroke="#1E1B18" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Kawaii face -->
      <circle cx="48" cy="27" r="2.6" fill="#1E1B18"/>
      <circle cx="49" cy="26" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="44" cy="31.5" rx="3" ry="1.6" fill="#FDA4AF"/>
      <path d="M54 33 Q58 36 61 32" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Spots -->
      <circle cx="31" cy="46" r="3" fill="#22C55E"/>
      <circle cx="28" cy="54" r="2.2" fill="#22C55E"/>
    </svg>`,
  },
  {
    id: 'rainbow-cloud',
    name: 'Pelangi Awan Lavender',
    category: 'kids',
    frameColor: '#A78BFA',
    innerBg: '#FFFFFF',
    innerBorderColor: '#F472B6',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Rainbow arcs -->
      <path d="M16 48 A24 24 0 0 1 64 48" fill="none" stroke="#EF4444" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M21 48 A19 19 0 0 1 59 48" fill="none" stroke="#FACC15" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M26 48 A14 14 0 0 1 54 48" fill="none" stroke="#4ADE80" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M31 48 A9 9 0 0 1 49 48" fill="none" stroke="#60A5FA" stroke-width="5.5" stroke-linecap="round"/>
      <!-- Fluffy smiling cloud -->
      <path d="M20 65 H60 C66 65 70 60 69 54 C68 48 62 45 57 46 C55 39 48 36 41 39 C37 35 28 36 25 43 C18 43 12 48 12 55 C12 61 15 65 20 65 Z" fill="#FFFFFF" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Kawaii cloud face -->
      <circle cx="33" cy="53" r="2.3" fill="#1E1B18"/>
      <circle cx="47" cy="53" r="2.3" fill="#1E1B18"/>
      <ellipse cx="28" cy="56.5" rx="2.8" ry="1.5" fill="#F9A8D4"/>
      <ellipse cx="52" cy="56.5" rx="2.8" ry="1.5" fill="#F9A8D4"/>
      <path d="M37 55.5 Q40 59 43 55.5" fill="none" stroke="#1E1B18" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'sunny-star',
    name: 'Bintang Ceria Oranye',
    category: 'kids',
    frameColor: '#F97316',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDE047',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Mini sparkles -->
      <circle cx="14" cy="20" r="2.5" fill="#F97316"/>
      <circle cx="67" cy="18" r="3" fill="#38BDF8"/>
      <circle cx="65" cy="64" r="2.2" fill="#F472B6"/>
      <!-- Chubby rounded star -->
      <path d="M40 10 L48.5 27.5 L68 30.2 L53.8 43.8 L57.2 63.2 L40 53.8 L22.8 63.2 L26.2 43.8 L12 30.2 L31.5 27.5 Z" fill="#FDE047" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Kawaii face -->
      <circle cx="33.5" cy="39" r="2.6" fill="#1E1B18"/>
      <circle cx="46.5" cy="39" r="2.6" fill="#1E1B18"/>
      <circle cx="34.3" cy="38.1" r="0.9" fill="#FFFFFF"/>
      <circle cx="47.3" cy="38.1" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="29" cy="43" rx="2.8" ry="1.5" fill="#FB7185"/>
      <ellipse cx="51" cy="43" rx="2.8" ry="1.5" fill="#FB7185"/>
      <path d="M36.5 43 Q40 47.5 43.5 43" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'ocean-whale',
    name: 'Paus Laut Tosca',
    category: 'kids',
    frameColor: '#0EA5A4',
    innerBg: '#FFFFFF',
    innerBorderColor: '#67E8F9',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Water spout -->
      <path d="M38 24 C38 14 31 12 27 16" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
      <path d="M38 24 C38 14 45 12 49 16" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="25" cy="19" r="2" fill="#38BDF8"/>
      <circle cx="51" cy="19" r="2" fill="#38BDF8"/>
      <!-- Whale body -->
      <path d="M13 47 C13 31 24 23 39 24 C51 25 58 34 59 45 C63 45 66 39 67 34 C70 38 71 45 67 49 C71 51 71 56 66 57 C61 58 58 55 56 54 C52 61 44 64 33 64 C21 64 13 58 13 47 Z" fill="#38BDF8" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Light belly -->
      <path d="M15 53 C22 51 35 52 46 58 C41 62 35 63 29 63 C21 63 16 59 15 53 Z" fill="#E0F2FE"/>
      <!-- Kawaii face -->
      <circle cx="26" cy="43" r="2.6" fill="#1E1B18"/>
      <circle cx="27" cy="42" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="32" cy="46.5" rx="3" ry="1.6" fill="#FDA4AF"/>
      <path d="M19 48 Q22 52 26 49" fill="none" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Little flipper -->
      <path d="M38 52 C41 58 47 59 48 54" fill="#0284C7" stroke="#1E1B18" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'sweet-cupcake',
    name: 'Cupcake Manis Berry',
    category: 'kids',
    frameColor: '#EC4899',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FBCFE8',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Cherry on top -->
      <path d="M41 16 Q46 9 50 12" fill="none" stroke="#16A34A" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="40" cy="18" r="6" fill="#EF4444" stroke="#1E1B18" stroke-width="2.3"/>
      <circle cx="38" cy="16" r="1.6" fill="#FCA5A5"/>
      <!-- Frosting -->
      <path d="M18 45 C14 38 19 30 27 30 C29 22 36 19 40 20 C44 19 51 22 53 30 C61 30 66 38 62 45 Z" fill="#F9A8D4" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Sprinkles -->
      <line x1="27" y1="35" x2="31" y2="33" stroke="#FACC15" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="49" y1="33" x2="53" y2="36" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="39" y1="29" x2="42" y2="27" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Wrapper -->
      <polygon points="21,44 59,44 53,68 27,68" fill="#FDE68A" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="31" y1="45" x2="33" y2="67" stroke="#F59E0B" stroke-width="1.8"/>
      <line x1="49" y1="45" x2="47" y2="67" stroke="#F59E0B" stroke-width="1.8"/>
      <!-- Kawaii face on wrapper -->
      <circle cx="34" cy="54" r="2.3" fill="#1E1B18"/>
      <circle cx="46" cy="54" r="2.3" fill="#1E1B18"/>
      <ellipse cx="30" cy="57.5" rx="2.4" ry="1.3" fill="#FB7185"/>
      <ellipse cx="50" cy="57.5" rx="2.4" ry="1.3" fill="#FB7185"/>
      <path d="M37 56.5 Q40 60 43 56.5" fill="none" stroke="#1E1B18" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'friendly-fox',
    name: 'Rubah Lucu Coral',
    category: 'kids',
    frameColor: '#EA580C',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDBA74',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Ears -->
      <polygon points="18,36 16,13 34,25" fill="#F97316" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="21,31 20,19 30,26" fill="#FFEDD5"/>
      <polygon points="62,36 64,13 46,25" fill="#F97316" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="59,31 60,19 50,26" fill="#FFEDD5"/>
      <!-- Fox head -->
      <path d="M16 40 C16 25 27 21 40 21 C53 21 64 25 64 40 C64 55 52 65 40 67 C28 65 16 55 16 40 Z" fill="#F97316" stroke="#1E1B18" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- White cheeks -->
      <path d="M17 44 C26 42 35 49 40 66 C28 64 18 55 17 44 Z" fill="#FFF7ED"/>
      <path d="M63 44 C54 42 45 49 40 66 C52 64 62 55 63 44 Z" fill="#FFF7ED"/>
      <!-- Eyes, nose, smile -->
      <circle cx="30" cy="43" r="2.7" fill="#1E1B18"/>
      <circle cx="50" cy="43" r="2.7" fill="#1E1B18"/>
      <circle cx="30.8" cy="42" r="0.9" fill="#FFFFFF"/>
      <circle cx="50.8" cy="42" r="0.9" fill="#FFFFFF"/>
      <ellipse cx="40" cy="51" rx="3.8" ry="2.6" fill="#1E1B18"/>
      <path d="M36 55.5 Q40 59 44 55.5" fill="none" stroke="#1E1B18" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="25" cy="48.5" rx="2.8" ry="1.4" fill="#FDA4AF"/>
      <ellipse cx="55" cy="48.5" rx="2.8" ry="1.4" fill="#FDA4AF"/>
    </svg>`,
  },
  {
    id: 'magic-book',
    name: 'Buku Pintar Indigo',
    category: 'kids',
    frameColor: '#4F46E5',
    innerBg: '#FFFFFF',
    innerBorderColor: '#A5B4FC',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <!-- Sparkles above book -->
      <path d="M40 9 L42 14 L47 16 L42 18 L40 23 L38 18 L33 16 L38 14 Z" fill="#FACC15" stroke="#1E1B18" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="24" cy="18" r="2.2" fill="#38BDF8"/>
      <circle cx="57" cy="18" r="2.2" fill="#F472B6"/>
      <!-- Book cover -->
      <rect x="17" y="25" width="46" height="44" rx="7" fill="#6366F1" stroke="#1E1B18" stroke-width="2.5"/>
      <!-- Spine -->
      <rect x="17" y="25" width="10" height="44" rx="4" fill="#4338CA" stroke="#1E1B18" stroke-width="2.3"/>
      <!-- Pages edge -->
      <rect x="27" y="29" width="32" height="36" rx="3" fill="#E0E7FF" stroke="#1E1B18" stroke-width="1.8"/>
      <!-- Bookmark ribbon -->
      <polygon points="48,25 55,25 55,39 51.5,35 48,39" fill="#F43F5E" stroke="#1E1B18" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Kawaii face on book -->
      <circle cx="37" cy="47" r="2.4" fill="#1E1B18"/>
      <circle cx="50" cy="47" r="2.4" fill="#1E1B18"/>
      <ellipse cx="33" cy="51" rx="2.6" ry="1.4" fill="#F9A8D4"/>
      <ellipse cx="54" cy="51" rx="2.6" ry="1.4" fill="#F9A8D4"/>
      <path d="M40.5 50 Q43.5 53.5 46.5 50" fill="none" stroke="#1E1B18" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
  },

  // === MINIMAL CLEAN OPTION (FOR FORMAL / MONOCHROME PRINTING) ===
  {
    id: 'classic-minimal',
    name: 'Klasik Minimalis',
    category: 'minimal',
    frameColor: '#1F2937',
    innerBg: '#FFFFFF',
    innerBorderColor: '#D1D5DB',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: false,
    iconSvg: '',
  },
];

export const COLORFUL_THEMES = NAMETAG_THEMES.filter((t) => t.category !== 'minimal');
export const TEMPLATE_THEMES = NAMETAG_THEMES.filter((t) => t.category === 'template');

export function getThemeById(id: string): NametagTheme {
  return NAMETAG_THEMES.find((t) => t.id === id) ?? NAMETAG_THEMES[0];
}

/** Fast deterministic PRNG (Mulberry32) so Preview, PDF, and DOCX share identical randomized themes */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getActiveThemePool(config: PrintConfig): NametagTheme[] {
  if (config.themeMode === 'single') {
    return [getThemeById(config.selectedThemeId)];
  }
  if (config.themePool === 'template') {
    return TEMPLATE_THEMES;
  }
  if (config.themePool === 'custom') {
    const picked = NAMETAG_THEMES.filter((t) => config.customThemeIds.includes(t.id));
    return picked.length > 0 ? picked : COLORFUL_THEMES;
  }
  return COLORFUL_THEMES;
}

/**
 * Assigns themes to `count` labels.
 * In `random` mode, uses a seeded shuffle-bag so colors look genuinely random,
 * stay balanced across the sheet, and avoid repeating the exact same theme side-by-side.
 */
export function assignThemes(count: number, config: PrintConfig, columns: number): NametagTheme[] {
  const pool = getActiveThemePool(config);
  if (count <= 0) return [];
  if (pool.length === 1) {
    return Array.from({ length: count }, () => pool[0]);
  }

  const rng = mulberry32(config.shuffleSeed || 1);
  const result: NametagTheme[] = [];
  let bag: NametagTheme[] = [];

  const refillBag = () => {
    bag = [...pool];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  };

  for (let i = 0; i < count; i++) {
    if (bag.length === 0) refillBag();

    const prevLeft = i > 0 && (columns <= 1 || i % columns !== 0) ? result[i - 1] : null;
    const prevTop = columns > 0 && i >= columns ? result[i - columns] : null;

    // Prefer picking a theme from the bag that differs from both left and top neighbors
    let pickIdx = bag.findIndex(
      (candidate) =>
        (!prevLeft || candidate.id !== prevLeft.id) && (!prevTop || candidate.id !== prevTop.id)
    );
    if (pickIdx === -1) {
      pickIdx = bag.findIndex((candidate) => !prevLeft || candidate.id !== prevLeft.id);
    }
    if (pickIdx === -1) {
      pickIdx = 0;
    }

    const [chosen] = bag.splice(pickIdx, 1);
    result.push(chosen);
  }

  return result;
}
