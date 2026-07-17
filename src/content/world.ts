/* Contenido del juego — extraído de data.ts en la Fase 2. */
import type { NPC, NpcKey, ChestSpot } from '../types';

/* ─────────── MAPA (44 × 30) ───────────
   G césped · . plaza · # edificio · T árbol · W agua · F fuente
   B banca · R calle · S acera · A arena (playa) · P muelle
   Distritos: parque/café/mercado/escuela (norte) · bosque (este)
              cine/biblioteca (calle) · clínica/hotel/granja (sur)
              playa y muelle (costa)                                */
export const MAP_ROWS: string[] = [
  "TTGGGGGGTT....##########..##################",
  "TGGGGGGGGT....##cafe####..#market###school##",
  "GGTGGGGGGG....##########..##################",
  "GGGGGWWGGG........d...........d.......d..GGG",
  "GGGGWWWWGG........................GGGGGGGGTG",
  "TGGGGWWGGGB...............B.....B.TGGTGGGGGG",
  "GGGGGGGGGG.......F................GGGGGGTGGT",
  "TGGBGGGGGG................T.....T.GTGGGGGGGG",
  "GGGGGGGGGG..........B.............GGGGTGGTGG",
  "....................T.............GGGGGGGGGG",
  "..................................GGGGGGGGGG",
  "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
  "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
  "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
  "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
  "..######......##########.#########..########",
  "..#stop#......##cinema##.#library#..##farm##",
  "..######......##########.#########..########",
  ".............................d..........d...",
  "..##########..##########..........GGTGGGGTGG",
  "..##clinic##..##hotel###..........GGGGGGGGGG",
  "..##########..##########..........GTGGTGGGTG",
  "......d............d..............GGGGGGGGGG",
  "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  "AAAABAAAAAAAABAAAAAAAABAAAAAAAAAAAAAAABAAAAA",
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAPPAAAAAAAAAAAAAA",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWPPWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWPPWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
];

/* ─────────── PERSONAJES ─────────── */
export const NPCS: Record<NpcKey, NPC> = {
  lin:   { name: 'LIN',   accent: 'en-AU', flag: '🇦🇺', label: 'Acento australiano',
           color: '#a560f0', x: 4,  y: 7,  role: 'Guardabosques del parque' },
  eddy:  { name: 'EDDY',  accent: 'en-AU', flag: '🇦🇺', label: 'Acento australiano',
           color: '#2ec4b6', x: 6,  y: 8,  role: 'Niño del parque' },
  zari:  { name: 'ZARI',  accent: 'en-US', flag: '🇺🇸', label: 'Acento americano',
           color: '#ff6fb5', x: 17, y: 3,  role: 'Barista del café' },
  oscar: { name: 'OSCAR', accent: 'en-GB', flag: '🇬🇧', label: 'Acento británico',
           color: '#f77f00', x: 18, y: 14, role: 'Taquillero del cine' },
  priya: { name: 'PRIYA', accent: 'en-IN', flag: '🇮🇳', label: 'Acento indio',
           color: '#ffc300', x: 4,  y: 14, role: 'Turista perdida' },
  duo:   { name: 'COCO',  accent: 'en-US', flag: '🐈‍⬛', label: 'Tu guía',
           color: '#35353d', x: 12, y: 8,  role: 'Gatito guía de la aventura' },
  raj:   { name: 'RAJ',   accent: 'en-IN', flag: '🇮🇳', label: 'Acento indio',
           color: '#e63946', x: 30, y: 5,  role: 'Vendedor del mercado' },
  maya:  { name: 'MAYA',  accent: 'en-GB', flag: '🇬🇧', label: 'Acento británico',
           color: '#457b9d', x: 27, y: 18, role: 'Bibliotecaria' },
  sam:   { name: 'SAM',   accent: 'en-US', flag: '🇺🇸', label: 'Acento americano',
           color: '#06d6a0', x: 8,  y: 22, role: 'Doctora de la clínica' },
  felix: { name: 'FELIX', accent: 'en-GB', flag: '🇬🇧', label: 'Acento británico',
           color: '#9d4edd', x: 17, y: 22, role: 'Conserje del hotel' },
  chloe: { name: 'CHLOE', accent: 'en-AU', flag: '🇦🇺', label: 'Acento australiano',
           color: '#ef476f', x: 26, y: 25, role: 'Socorrista de la playa' },
  amara: { name: 'AMARA', accent: 'en-IN', flag: '🇮🇳', label: 'Acento indio',
           color: '#f4845f', x: 37, y: 4,  role: 'Maestra de la escuela' },
  bo:    { name: 'BO',    accent: 'en-US', flag: '🇺🇸', label: 'Acento americano',
           color: '#a47148', x: 40, y: 20, role: 'Granjero' },
};

/* Frases que dicen los NPC al pasar cerca (ambiente) */
export const IDLE_LINES: Record<NpcKey, string> = {
  lin:   "G'day! Lovely weather for a stroll, isn't it?",
  eddy:  "Hey! Wanna help us out?",
  zari:  "Fresh coffee, come on in!",
  oscar: "Evening! The film's about to start.",
  priya: "Excuse me... hello?",
  duo:   "Meow! Keep going — practice makes perfect!",
  raj:   "Fresh mangoes! Best price in town, my friend!",
  maya:  "Shhh... this is a library. But hello there!",
  sam:   "An apple a day keeps the doctor away!",
  felix: "Welcome! May I take your luggage?",
  chloe: "Swim between the flags, mate!",
  amara: "Good morning! Class starts in five minutes!",
  bo:    "Howdy! Mighty fine weather for the harvest!",
};

/* ══════════ SISTEMA DE RECOMPENSAS ══════════ */

/* Lugares donde pueden aparecer cofres misteriosos (todos transitables) */
export const CHEST_SPOTS: ChestSpot[] = [
  { x: 2,  y: 4 },  { x: 20, y: 10 }, { x: 8,  y: 16 }, { x: 31, y: 4 },
  { x: 5,  y: 24 }, { x: 25, y: 24 }, { x: 29, y: 28 }, { x: 37, y: 9 },
  { x: 42, y: 20 }, { x: 12, y: 18 }, { x: 33, y: 10 }, { x: 18, y: 8 },
  { x: 40, y: 11 }, { x: 3,  y: 22 },
];
