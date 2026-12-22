import type { NametagTheme, PrintConfig } from '../types/nametag';

/**
 * 20 3D Puffy Soft-Clay themes powered by icons from bagaspng/blender-puffy-icons-skill (MIT License),
 * paired with vibrant harmonized frames + 1 clean minimal no-icon option.
 */
export const NAMETAG_THEMES: NametagTheme[] = [
  // === 8 FEATURED SCHOOL & KIDS FAVORITES ===
  {
    id: 'trophy',
    name: 'Piala Juara Emas',
    category: 'featured',
    frameColor: '#F59E0B',
    innerBg: '#FFFFFF',
    innerBorderColor: '#60A5FA',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/03_trophy_win.png',
  },
  {
    id: 'piggy-bank',
    name: 'Celengan Pink',
    category: 'featured',
    frameColor: '#F472B6',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FBCFE8',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/04_piggy_bank_coin.png',
  },
  {
    id: 'grad-cap',
    name: 'Topi Wisuda Navy',
    category: 'featured',
    frameColor: '#314C8C',
    innerBg: '#FFFFFF',
    innerBorderColor: '#F6BA3D',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/17_graduation_cap.png',
  },
  {
    id: 'microscope',
    name: 'Mikroskop Mint',
    category: 'featured',
    frameColor: '#24B49A',
    innerBg: '#FFFFFF',
    innerBorderColor: '#99F6E4',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/18_microscope_lab.png',
  },
  {
    id: 'gamepad',
    name: 'Gamepad Ungu',
    category: 'featured',
    frameColor: '#7C6AF2',
    innerBg: '#FFFFFF',
    innerBorderColor: '#C4B5FD',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/20_game_controller.png',
  },
  {
    id: 'compass',
    name: 'Kompas Biru',
    category: 'featured',
    frameColor: '#4A74E8',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDBA74',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/06_compass_navigate.png',
  },
  {
    id: 'sprout',
    name: 'Tunas Hijau',
    category: 'featured',
    frameColor: '#38B26C',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDBA74',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/09_plant_sprout.png',
  },
  {
    id: 'bell',
    name: 'Lonceng Kuning',
    category: 'featured',
    frameColor: '#F6BA3D',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDE68A',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/02_notification_bell.png',
  },

  // === 12 ADDITIONAL 3D PUFFY SOFT-CLAY THEMES ===
  {
    id: 'padlock',
    name: 'Gembok Coral',
    category: 'puffy',
    frameColor: '#E85D4A',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FCD34D',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/01_security_padlock.png',
  },
  {
    id: 'dice',
    name: 'Dadu Merah',
    category: 'puffy',
    frameColor: '#E73B27',
    innerBg: '#FFFFFF',
    innerBorderColor: '#F19BA3',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/11_dice_roll.png',
  },
  {
    id: 'megaphone',
    name: 'Megafon Ungu',
    category: 'puffy',
    frameColor: '#8B69B0',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FB923C',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/07_megaphone_announce.png',
  },
  {
    id: 'coffee-mug',
    name: 'Cangkir Biru Langit',
    category: 'puffy',
    frameColor: '#2FA4D7',
    innerBg: '#FFFFFF',
    innerBorderColor: '#93C5FD',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/10_coffee_mug_stir.png',
  },
  {
    id: 'headphones',
    name: 'Headphone Indigo',
    category: 'puffy',
    frameColor: '#3F5192',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDBA74',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/12_headphones_beat.png',
  },
  {
    id: 'dumbbell',
    name: 'Barbel Berry',
    category: 'puffy',
    frameColor: '#DB4D82',
    innerBg: '#FFFFFF',
    innerBorderColor: '#F9A8D4',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/13_dumbbell_press.png',
  },
  {
    id: 'house-key',
    name: 'Kunci Emas',
    category: 'puffy',
    frameColor: '#EAB308',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FDE047',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/14_key_turn.png',
  },
  {
    id: 'battery',
    name: 'Baterai Hijau',
    category: 'puffy',
    frameColor: '#2E9E68',
    innerBg: '#FFFFFF',
    innerBorderColor: '#86EFAC',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/05_battery_charging.png',
  },
  {
    id: 'toggle',
    name: 'Saklar Tosca',
    category: 'puffy',
    frameColor: '#1FA3A3',
    innerBg: '#FFFFFF',
    innerBorderColor: '#67E8F9',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/08_toggle_switch.png',
  },
  {
    id: 'studio-mic',
    name: 'Mikrofon Studio',
    category: 'puffy',
    frameColor: '#475569',
    innerBg: '#FFFFFF',
    innerBorderColor: '#FCA5A5',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/15_podcast_mic.png',
  },
  {
    id: 'wallet',
    name: 'Dompet Karamel',
    category: 'puffy',
    frameColor: '#C97A3C',
    innerBg: '#FFFFFF',
    innerBorderColor: '#86EFAC',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/16_wallet_cash.png',
  },
  {
    id: 'delivery-box',
    name: 'Kotak Paket Kraft',
    category: 'puffy',
    frameColor: '#C99768',
    innerBg: '#FFFFFF',
    innerBorderColor: '#93C5FD',
    dashColor: '#9CA3AF',
    textColor: '#111111',
    hasIcon: true,
    iconUrl: '/icons/puffy/19_delivery_box.png',
  },

  // === CLEAN MONOCHROME MINIMAL OPTION ===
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
    iconUrl: '',
  },
];

export const COLORFUL_THEMES = NAMETAG_THEMES.filter((t) => t.category !== 'minimal');
export const FEATURED_THEMES = NAMETAG_THEMES.filter((t) => t.category === 'featured');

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
  if (config.themePool === 'featured') {
    return FEATURED_THEMES;
  }
  if (config.themePool === 'custom') {
    const picked = NAMETAG_THEMES.filter((t) => config.customThemeIds.includes(t.id));
    return picked.length > 0 ? picked : COLORFUL_THEMES;
  }
  return COLORFUL_THEMES;
}

/**
 * Assigns themes to `count` labels.
 * In `random` mode, uses a seeded shuffle-bag so themes stay balanced across the sheet
 * and never repeat the exact same icon/color side-by-side (including paired copies of the same name).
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
