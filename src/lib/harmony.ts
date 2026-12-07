export type NoteName =
  | 'C'
  | 'C#'
  | 'Db'
  | 'D'
  | 'D#'
  | 'Eb'
  | 'E'
  | 'F'
  | 'F#'
  | 'Gb'
  | 'G'
  | 'G#'
  | 'Ab'
  | 'A'
  | 'A#'
  | 'Bb'
  | 'B';

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'aug'
  | 'dim'
  | 'sus4'
  | 'sus2'
  | 'maj7'
  | 'm7'
  | '7'
  | 'm7b5'
  | 'dim7'
  | 'mMaj7'
  | '6'
  | 'm6'
  | 'maj9'
  | 'm9'
  | '9'
  | '7b9'
  | '13'
  | 'add9';

export type VoicingType = 'close' | 'shell' | 'rootlessA' | 'rootlessB' | 'drop2';

export interface ChordDefinition {
  quality: ChordQuality;
  label: string;
  symbol: string;
  koreanName: string;
  category: 'triad' | 'seventh' | 'tension';
  intervals: number[];
  degreeLabels: string[];
  formula: string;
  description: string;
  kpopTip: string;
}

export interface VoicedNote {
  midi: number;
  pitchClass: number;
  noteName: string;
  octave: number;
  degree: string;
  isGuideTone: boolean;
  isRoot: boolean;
}

export interface DiatonicChord {
  degree: string;
  roman: string;
  root: NoteName;
  quality: ChordQuality;
  symbol: string;
  functionType: 'T' | 'SD' | 'D';
  functionKorean: string;
  notes: VoicedNote[];
}

export interface ProgressionStep {
  roman: string;
  semitoneOffset: number;
  quality: ChordQuality;
  bassOffset?: number;
  beats: number;
  tip: string;
}

export interface ProgressionPreset {
  id: string;
  name: string;
  koreanName: string;
  genre: string;
  description: string;
  bpm: number;
  steps: ProgressionStep[];
}

export const CIRCLE_OF_FIFTHS: NoteName[] = [
  'C',
  'G',
  'D',
  'A',
  'E',
  'B',
  'Gb',
  'Db',
  'Ab',
  'Eb',
  'Bb',
  'F',
];

export const CHROMATIC_KEYS: NoteName[] = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'Gb',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
];

const SHARP_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NAMES: NoteName[] = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const NOTE_TO_PC: Record<NoteName, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

const FLAT_KEYS = new Set<NoteName>(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb']);
const GUIDE_DEGREES = new Set(['3', 'b3', '7', 'b7', 'bb7']);

export const CHORD_DEFINITIONS: Record<ChordQuality, ChordDefinition> = {
  maj: {
    quality: 'maj',
    label: 'Major',
    symbol: '',
    koreanName: '장3화음 (Major Triad)',
    category: 'triad',
    intervals: [0, 4, 7],
    degreeLabels: ['R', '3', '5'],
    formula: '1 - 3 - 5',
    description: '가장 밝고 안정적인 기본 3화음입니다. 근음에서 장3도(4반음), 완전5도(7반음)를 쌓습니다.',
    kpopTip: '오른손 전위(1전위/2전위)로 중앙 음역대에 모아 치면 깔끔한 팝 반주가 됩니다.',
  },
  min: {
    quality: 'min',
    label: 'minor',
    symbol: 'm',
    koreanName: '단3화음 (Minor Triad)',
    category: 'triad',
    intervals: [0, 3, 7],
    degreeLabels: ['R', 'b3', '5'],
    formula: '1 - b3 - 5',
    description: 'Major에서 3음만 반음 내려 서정적이고 차분한 감성을 만드는 3화음입니다.',
    kpopTip: '발라드에서는 5음 위에 9음(장2도)을 살짝 얹어 add9처럼 치면 더 따뜻해집니다.',
  },
  sus4: {
    quality: 'sus4',
    label: 'sus4',
    symbol: 'sus4',
    koreanName: '서스포 (Suspended 4th)',
    category: 'triad',
    intervals: [0, 5, 7],
    degreeLabels: ['R', '4', '5'],
    formula: '1 - 4 - 5',
    description: '3음 대신 완전4도를 눌러 공중에 떠 있는 듯한 여운과 기대감을 만듭니다.',
    kpopTip: 'V7sus4 → V7 → I 형태로 후렴 직전 긴장감을 끌어올릴 때 단골로 쓰입니다.',
  },
  sus2: {
    quality: 'sus2',
    label: 'sus2',
    symbol: 'sus2',
    koreanName: '서스투 (Suspended 2nd)',
    category: 'triad',
    intervals: [0, 2, 7],
    degreeLabels: ['R', '2', '5'],
    formula: '1 - 2 - 5',
    description: '3음 대신 장2도를 눌러 맑고 투명하며 모던한 울림을 만듭니다.',
    kpopTip: '인디 팝·어쿠스틱 발라드 인트로에서 아르페지오로 펼치면 매우 세련됩니다.',
  },
  aug: {
    quality: 'aug',
    label: 'aug',
    symbol: 'aug',
    koreanName: '증3화음 (Augmented)',
    category: 'triad',
    intervals: [0, 4, 8],
    degreeLabels: ['R', '3', '#5'],
    formula: '1 - 3 - #5',
    description: '5음을 반음 올려 몽환적이고 바깥으로 뻗어나가는 긴장감을 만듭니다.',
    kpopTip: 'C → Caug → C6처럼 5음이 반음씩 올라가는 라인 클리셰(Line Cliché)에 자주 쓰입니다.',
  },
  dim: {
    quality: 'dim',
    label: 'dim',
    symbol: 'dim',
    koreanName: '감3화음 (Diminished)',
    category: 'triad',
    intervals: [0, 3, 6],
    degreeLabels: ['R', 'b3', 'b5'],
    formula: '1 - b3 - b5',
    description: '3음과 5음을 모두 반음 내려 좁고 불안정한 긴장감을 형성합니다.',
    kpopTip: '실전 가요 반주에서는 3화음보다 dim7(4화음)으로 패싱 코드에 쓰는 경우가 많습니다.',
  },
  maj7: {
    quality: 'maj7',
    label: 'Maj7',
    symbol: 'Maj7',
    koreanName: '메이저 세븐 (Major 7th)',
    category: 'seventh',
    intervals: [0, 4, 7, 11],
    degreeLabels: ['R', '3', '5', '7'],
    formula: '1 - 3 - 5 - 7',
    description: '장3화음에 장7도(근음 반음 아래)를 더해 세련되고 부드러운 재즈·발라드 색채를 냅니다.',
    kpopTip: 'C키에서 I(CMaj7)와 IV(FMaj7)를 3화음 대신 Maj7으로만 바꿔도 사운드가 확 고급스러워집니다.',
  },
  m7: {
    quality: 'm7',
    label: 'm7',
    symbol: 'm7',
    koreanName: '마이너 세븐 (Minor 7th)',
    category: 'seventh',
    intervals: [0, 3, 7, 10],
    degreeLabels: ['R', 'b3', '5', 'b7'],
    formula: '1 - b3 - 5 - b7',
    description: '단3화음에 단7도를 더한 코드로, R&B·발라드·재즈의 가장 핵심적인 마이너 사운드입니다.',
    kpopTip: 'ii(Dm7), iii(Em7), vi(Am7)에 모두 적용되며, 왼손 근음 + 오른손 b3-5-b7 조합이 깔끔합니다.',
  },
  '7': {
    quality: '7',
    label: '7 (Dom7)',
    symbol: '7',
    koreanName: '도미넌트 세븐 (Dominant 7th)',
    category: 'seventh',
    intervals: [0, 4, 7, 10],
    degreeLabels: ['R', '3', '5', 'b7'],
    formula: '1 - 3 - 5 - b7',
    description: '장3도와 단7도 사이의 트라이톤(증4도)이 다음 코드로 강하게 해결하려는 추진력을 만듭니다.',
    kpopTip: 'G7에서 B(3음)→C, F(b7음)→E로 반음씩 해결되는 가이드톤 연결을 꼭 느껴보세요.',
  },
  m7b5: {
    quality: 'm7b5',
    label: 'm7(b5)',
    symbol: 'm7(b5)',
    koreanName: '하프 디미니시 (Half-Diminished)',
    category: 'seventh',
    intervals: [0, 3, 6, 10],
    degreeLabels: ['R', 'b3', 'b5', 'b7'],
    formula: '1 - b3 - b5 - b7',
    description: 'm7에서 5음만 반음 내린 코드로, 애절하고 극적인 마이너 진행의 시작을 알립니다.',
    kpopTip: 'Bm7(b5) → E7 → Am7처럼 6도 마이너(vi)로 가는 마이너 투파이브원에 단골로 등장합니다.',
  },
  dim7: {
    quality: 'dim7',
    label: 'dim7',
    symbol: 'dim7',
    koreanName: '디미니시 세븐 (Diminished 7th)',
    category: 'seventh',
    intervals: [0, 3, 6, 9],
    degreeLabels: ['R', 'b3', 'b5', 'bb7'],
    formula: '1 - b3 - b5 - bb7',
    description: '모든 인접 음이 단3도(3반음) 간격인 대칭 4화음으로, 강한 경과적 긴장감을 만듭니다.',
    kpopTip: 'CMaj7 → C#dim7 → Dm7처럼 베이스가 반음 올라갈 때 넣으면 프로 느낌의 연결이 됩니다.',
  },
  mMaj7: {
    quality: 'mMaj7',
    label: 'm(Maj7)',
    symbol: 'm(Maj7)',
    koreanName: '마이너 메이저 세븐',
    category: 'seventh',
    intervals: [0, 3, 7, 11],
    degreeLabels: ['R', 'b3', '5', '7'],
    formula: '1 - b3 - 5 - 7',
    description: '단3화음 위에 장7도를 얹어 영화 음악이나 재즈 발라드 같은 신비로운 긴장을 줍니다.',
    kpopTip: 'Am → Am(Maj7) → Am7 → Am6처럼 내부 성부가 반음씩 하행하는 감성 발라드 클리셰에 쓰입니다.',
  },
  '6': {
    quality: '6',
    label: '6',
    symbol: '6',
    koreanName: '메이저 식스 (Major 6th)',
    category: 'seventh',
    intervals: [0, 4, 7, 9],
    degreeLabels: ['R', '3', '5', '6'],
    formula: '1 - 3 - 5 - 6',
    description: '장3화음에 장6도를 더해 Maj7보다 한층 따뜻하고 클래식한 안정감을 줍니다.',
    kpopTip: '멜로디가 근음(도)에 머물 때 Maj7의 7음(시)이 부딪히면 대신 C6로 바꾸면 깔끔합니다.',
  },
  m6: {
    quality: 'm6',
    label: 'm6',
    symbol: 'm6',
    koreanName: '마이너 식스 (Minor 6th)',
    category: 'seventh',
    intervals: [0, 3, 7, 9],
    degreeLabels: ['R', 'b3', '5', '6'],
    formula: '1 - b3 - 5 - 6',
    description: '단3화음에 장6도를 더해 쓸쓸하면서도 세련된 재즈·보사노바 분위기를 냅니다.',
    kpopTip: 'C키 발라드에서 IV(FMaj7) → ivm6(Fm6) → I(CMaj7)로 끝내면 아련한 여운이 극대화됩니다.',
  },
  add9: {
    quality: 'add9',
    label: 'add9',
    symbol: 'add9',
    koreanName: '애드 나인 (Add 9th)',
    category: 'tension',
    intervals: [0, 2, 4, 7],
    degreeLabels: ['R', '9', '3', '5'],
    formula: '1 - 2(9) - 3 - 5',
    description: '7음 없이 3화음에 9음(2음)만 더해 맑고 대중적인 K-pop 발라드 사운드를 만듭니다.',
    kpopTip: '오른손에서 2음(D)과 3음(E)을 나란히 붙여 치는 클러스터 울림이 가요 발라드의 핵심입니다.',
  },
  maj9: {
    quality: 'maj9',
    label: 'Maj9',
    symbol: 'Maj9',
    koreanName: '메이저 나인 (Major 9th)',
    category: 'tension',
    intervals: [0, 4, 7, 11, 14],
    degreeLabels: ['R', '3', '5', '7', '9'],
    formula: '1 - 3 - 5 - 7 - 9',
    description: 'Maj7에 9음을 더해 몽환적이고 넓게 퍼지는 시티팝·재즈 발라드 사운드를 만듭니다.',
    kpopTip: '왼손은 C, 오른손은 Em7(E-G-B-D)을 치면 곧바로 풍성한 CMaj9가 완성됩니다!',
  },
  m9: {
    quality: 'm9',
    label: 'm9',
    symbol: 'm9',
    koreanName: '마이너 나인 (Minor 9th)',
    category: 'tension',
    intervals: [0, 3, 7, 10, 14],
    degreeLabels: ['R', 'b3', '5', 'b7', '9'],
    formula: '1 - b3 - 5 - b7 - 9',
    description: 'm7에 9음을 더해 부드럽고 감각적인 R&B·네오소울·재즈 톤을 완성합니다.',
    kpopTip: 'Dm9는 왼손 D + 오른손 FMaj7(F-A-C-E)으로 생각하면 1초 만에 잡을 수 있습니다.',
  },
  '9': {
    quality: '9',
    label: '9 (Dom9)',
    symbol: '9',
    koreanName: '도미넌트 나인 (Dominant 9th)',
    category: 'tension',
    intervals: [0, 4, 7, 10, 14],
    degreeLabels: ['R', '3', '5', 'b7', '9'],
    formula: '1 - 3 - 5 - b7 - 9',
    description: '도미넌트7의 거친 느낌을 부드럽고 세련되게 감싸주는 가장 인기 있는 텐션 코드입니다.',
    kpopTip: 'G9는 왼손 G + 오른손 Bm7(b5) 또는 F-A-B-D(루트리스)로 잡으면 부드럽게 해결됩니다.',
  },
  '7b9': {
    quality: '7b9',
    label: '7(b9)',
    symbol: '7(b9)',
    koreanName: '도미넌트 플랫나인',
    category: 'tension',
    intervals: [0, 4, 7, 10, 13],
    degreeLabels: ['R', '3', '5', 'b7', 'b9'],
    formula: '1 - 3 - 5 - b7 - b9',
    description: '도미넌트7에 단9도(b9)를 더해 마이너 코드로 해결할 때 강렬한 애절함을 줍니다.',
    kpopTip: 'A7(b9) → Dm7처럼 마이너로 가는 세컨더리 도미넌트에 쓰면 드라마틱한 재즈 색채가 납니다.',
  },
  '13': {
    quality: '13',
    label: '13 (Dom13)',
    symbol: '13',
    koreanName: '도미넌트 서틴 (Dominant 13th)',
    category: 'tension',
    intervals: [0, 4, 10, 14, 21],
    degreeLabels: ['R', '3', 'b7', '9', '13'],
    formula: '1 - 3 - b7 - 9 - 13',
    description: '5음을 생략하고 9음과 13음을 함께 쌓아 화려하고 세련된 재즈 피아노 사운드를 만듭니다.',
    kpopTip: 'Dm9(F-A-C-E) → G13(F-A-B-E)처럼 C를 B로 한 음만 내리면 바로 G13 보이싱이 됩니다!',
  },
};

export const PROGRESSIONS: ProgressionPreset[] = [
  {
    id: '4536251',
    name: 'K-pop Golden Progression',
    koreanName: 'K-pop 황금 진행 (4-5-3-6-2-5-1)',
    genre: '가요 발라드 · K-pop',
    description: '한국 가요 발라드와 드라마 OST 후렴에서 가장 사랑받는 서정적이고 안정적인 7마디 순환 진행입니다.',
    bpm: 74,
    steps: [
      { roman: 'IVMaj7', semitoneOffset: 5, quality: 'maj7', beats: 4, tip: '서브도미넌트(SD)로 벅차오르는 후렴 시작' },
      { roman: 'V7', semitoneOffset: 7, quality: '7', beats: 4, tip: '도미넌트 추진력 (F/G처럼 4도/5베이스로 치면 더 부드러움)' },
      { roman: 'iiim7', semitoneOffset: 4, quality: 'm7', beats: 4, tip: '1도 대신 3도 마이너로 살짝 아련하게 우회' },
      { roman: 'vim7', semitoneOffset: 9, quality: 'm7', beats: 4, tip: '5도권 하행으로 자연스럽게 감성 고조' },
      { roman: 'iim7', semitoneOffset: 2, quality: 'm7', beats: 4, tip: '투파이브원(ii-V-I)의 출발점' },
      { roman: 'V7', semitoneOffset: 7, quality: '9', beats: 4, tip: '9텐션으로 부드럽게 토닉을 향해 해결 준비' },
      { roman: 'IMaj7', semitoneOffset: 0, quality: 'maj7', beats: 4, tip: '안정적이고 따뜻한 토닉(T) 해결' },
    ],
  },
  {
    id: 'canon',
    name: 'Canon Progression',
    koreanName: '캐논 진행 (베이스 순차 하행)',
    genre: '가요 · 팝 클래식',
    description: '분수 코드(V/7, I/3)를 활용해 베이스가 계단처럼 한 음씩 내려가는 감동적인 정석 진행입니다.',
    bpm: 78,
    steps: [
      { roman: 'I', semitoneOffset: 0, quality: 'maj', beats: 2, tip: '기준 토닉 (베이스 1도)' },
      { roman: 'V/7', semitoneOffset: 7, quality: 'maj', bassOffset: 11, beats: 2, tip: '3음(7도)이 베이스에 와서 한 칸 하행' },
      { roman: 'vi', semitoneOffset: 9, quality: 'm7', beats: 2, tip: '베이스 6도로 자연스럽게 연결' },
      { roman: 'iii', semitoneOffset: 4, quality: 'm7', beats: 2, tip: '3도 마이너로 아련한 분위기 유지' },
      { roman: 'IV', semitoneOffset: 5, quality: 'maj7', beats: 2, tip: '서브도미넌트로 따뜻하게 받쳐줌' },
      { roman: 'I/3', semitoneOffset: 0, quality: 'maj', bassOffset: 4, beats: 2, tip: '1도의 1전위(베이스 3도)로 2도까지 부드럽게 연결' },
      { roman: 'ii', semitoneOffset: 2, quality: 'm7', beats: 2, tip: '베이스 2도 · 도미넌트 직전 준비' },
      { roman: 'V', semitoneOffset: 7, quality: '7', beats: 2, tip: '도미넌트 해결로 처음으로 순환' },
    ],
  },
  {
    id: 'money',
    name: 'Pop Four-Chord (Money Chords)',
    koreanName: '머니코드 (I - V - vi - IV)',
    genre: '팝 · K-pop · 록',
    description: '전 세계 수많은 히트곡에서 쓰이는 가장 직관적이고 에너지 넘치는 4코드 순환 진행입니다.',
    bpm: 96,
    steps: [
      { roman: 'I', semitoneOffset: 0, quality: 'add9', beats: 4, tip: 'add9으로 맑고 모던한 시작' },
      { roman: 'V', semitoneOffset: 7, quality: 'maj', beats: 4, tip: '밝고 힘 있게 앞으로 밀어주는 도미넌트' },
      { roman: 'vim7', semitoneOffset: 9, quality: 'm7', beats: 4, tip: '감성을 더하는 6도 마이너' },
      { roman: 'IVMaj7', semitoneOffset: 5, quality: 'maj7', beats: 4, tip: '포근하게 다음 마디의 I로 이어줌' },
    ],
  },
  {
    id: 'ii-v-i',
    name: 'Jazz ii-V-I Turnaround',
    koreanName: '재즈 투파이브원 (ii9 - V13 - IMaj9 - VI7)',
    genre: '재즈 · 네오소울',
    description: '재즈 화성학의 심장인 ii-V-I에 세컨더리 도미넌트 VI7을 붙여 무한 루프 연습할 수 있는 진행입니다.',
    bpm: 88,
    steps: [
      { roman: 'iim9', semitoneOffset: 2, quality: 'm9', beats: 4, tip: '루트리스 A형으로 잡으면 V13으로 손가락 1개만 이동!' },
      { roman: 'V13', semitoneOffset: 7, quality: '13', beats: 4, tip: '세련된 재즈 도미넌트 13th' },
      { roman: 'IMaj9', semitoneOffset: 0, quality: 'maj9', beats: 4, tip: '풍성한 토닉 Maj9 해결' },
      { roman: 'VI7(b9)', semitoneOffset: 9, quality: '7b9', beats: 4, tip: '다음 마디 iim9로 돌아가는 세컨더리 도미넌트' },
    ],
  },
  {
    id: 'modal-ballad',
    name: 'Modal Interchange Ballad',
    koreanName: '감성 발라드 모달 인터체인지 (I - IV - ivm - I)',
    genre: '감성 발라드',
    description: '메이저 곡에서 마이너의 ivm7을 빌려와 6음→b6음→5음으로 반음 하행하는 눈물 포인트 진행입니다.',
    bpm: 68,
    steps: [
      { roman: 'IMaj7', semitoneOffset: 0, quality: 'maj7', beats: 4, tip: '평온하고 따뜻한 시작' },
      { roman: 'IVMaj7', semitoneOffset: 5, quality: 'maj7', beats: 4, tip: '장3음(키의 6음)이 밝게 울림' },
      { roman: 'ivm7', semitoneOffset: 5, quality: 'm7', beats: 4, tip: '모달 인터체인지! 3음이 반음 내려가며 극적인 애절함' },
      { roman: 'IMaj9', semitoneOffset: 0, quality: 'maj9', beats: 4, tip: '반음 더 내려 5음으로 부드럽게 안착' },
    ],
  },
  {
    id: 'citypop',
    name: 'City Pop & R&B Groove',
    koreanName: '시티팝 · R&B 진행 (IV - III7 - vi - Im7)',
    genre: '시티팝 · R&B',
    description: '세컨더리 도미넌트(III7)와 투파이브(Im7-IV7)가 어우러져 도회적이고 그루비한 분위기를 냅니다.',
    bpm: 102,
    steps: [
      { roman: 'IVMaj7', semitoneOffset: 5, quality: 'maj7', beats: 4, tip: '4도 메이저7으로 도회적인 오프닝' },
      { roman: 'III7', semitoneOffset: 4, quality: '7', beats: 4, tip: 'vim7을 겨냥하는 세컨더리 도미넌트 (V7/vi)' },
      { roman: 'vim7', semitoneOffset: 9, quality: 'm7', beats: 4, tip: '부드럽게 해결되는 6도 마이너7' },
      { roman: 'Im7', semitoneOffset: 0, quality: 'm7', beats: 2, tip: '잠시 4도 키로 전조하는 듯한 R&B 연결' },
      { roman: 'IVMaj7', semitoneOffset: 5, quality: 'maj9', beats: 2, tip: '다시 4도 텐션으로 확장' },
      { roman: 'V9', semitoneOffset: 7, quality: '9', beats: 4, tip: '그루비한 도미넌트 9th로 루프 완성' },
    ],
  },
];

export function noteNameToPitchClass(name: NoteName): number {
  return NOTE_TO_PC[name];
}

export function shouldPreferFlat(key: NoteName): boolean {
  return FLAT_KEYS.has(key) || key.includes('b');
}

export function midiToNoteName(midi: number, preferFlat = false): string {
  const pc = ((midi % 12) + 12) % 12;
  return preferFlat ? FLAT_NAMES[pc] : SHARP_NAMES[pc];
}

function pitchClassToNoteName(pc: number, preferFlat: boolean): NoteName {
  const normalized = ((pc % 12) + 12) % 12;
  return preferFlat ? FLAT_NAMES[normalized] : SHARP_NAMES[normalized];
}

export function transposeNote(note: NoteName, semitones: number, preferFlat?: boolean): NoteName {
  const pc = (noteNameToPitchClass(note) + semitones + 120) % 12;
  const useFlat = preferFlat ?? shouldPreferFlat(note);
  return pitchClassToNoteName(pc, useFlat);
}

export function getChordSymbol(root: NoteName, quality: ChordQuality, bassNote?: NoteName): string {
  const def = CHORD_DEFINITIONS[quality];
  const base = `${root}${def.symbol}`;
  return bassNote && bassNote !== root ? `${base}/${bassNote}` : base;
}

function makeVoicedNote(midi: number, degree: string, preferFlat: boolean): VoicedNote {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return {
    midi,
    pitchClass: pc,
    noteName: midiToNoteName(midi, preferFlat),
    octave,
    degree,
    isGuideTone: GUIDE_DEGREES.has(degree),
    isRoot: degree === 'R',
  };
}

export function buildChord(
  root: NoteName,
  quality: ChordQuality,
  options?: {
    octave?: number;
    inversion?: number;
    voicing?: VoicingType;
    bassNote?: NoteName;
  },
): VoicedNote[] {
  const octave = options?.octave ?? 4;
  const inversion = Math.max(0, options?.inversion ?? 0);
  const voicing: VoicingType = options?.voicing ?? 'close';
  const bassNote = options?.bassNote;

  const def = CHORD_DEFINITIONS[quality];
  const rootPc = noteNameToPitchClass(root);
  const preferFlat =
    shouldPreferFlat(root) ||
    quality === 'min' ||
    quality === 'dim' ||
    quality === 'm7' ||
    quality === 'm7b5' ||
    quality === 'dim7' ||
    quality === '7b9';

  const rootMidi = (octave + 1) * 12 + rootPc;

  let rawPairs: Array<{ midi: number; degree: string }> = def.intervals.map((semi, idx) => ({
    midi: rootMidi + semi,
    degree: def.degreeLabels[idx],
  }));

  if (voicing === 'close') {
    const invCount = rawPairs.length > 0 ? inversion % rawPairs.length : 0;
    for (let i = 0; i < invCount; i++) {
      const lowest = rawPairs.shift();
      if (lowest) {
        rawPairs.push({ midi: lowest.midi + 12, degree: lowest.degree });
      }
    }
  } else if (voicing === 'shell') {
    const rootItem = rawPairs[0];
    const thirdItem = rawPairs.find((p) => ['3', 'b3', '4', '2'].includes(p.degree)) ?? rawPairs[1];
    const seventhItem =
      rawPairs.find((p) => ['7', 'b7', 'bb7', '6'].includes(p.degree)) ?? rawPairs[rawPairs.length - 1];
    const picked = [rootItem, thirdItem, seventhItem].filter(
      (item, idx, arr) => Boolean(item) && arr.findIndex((x) => x.midi === item.midi) === idx,
    );
    rawPairs = picked;
  } else if (voicing === 'rootlessA' || voicing === 'rootlessB') {
    const nonRoot = rawPairs.filter((p) => p.degree !== 'R');
    // For 7th chords without 9th, add a tasteful 9th (14 semitones, or 13 for 7b9) so rootless has 4 rich voices
    const hasNine = nonRoot.some((p) => p.degree === '9' || p.degree === 'b9');
    if (!hasNine && def.category === 'seventh' && quality !== 'dim7' && quality !== 'm7b5') {
      nonRoot.push({ midi: rootMidi + 14, degree: '9' });
    }
    rawPairs = nonRoot.sort((a, b) => a.midi - b.midi);

    if (voicing === 'rootlessB' && rawPairs.length >= 3) {
      // Rotate so 7th/6th is at the bottom
      const seventhIdx = rawPairs.findIndex((p) => ['7', 'b7', 'bb7', '6'].includes(p.degree));
      if (seventhIdx > 0) {
        const lower = rawPairs.slice(0, seventhIdx).map((p) => ({ midi: p.midi + 12, degree: p.degree }));
        const upper = rawPairs.slice(seventhIdx);
        rawPairs = [...upper, ...lower];
      }
      // Shift down an octave if it sits too high (above C5)
      if (rawPairs[0].midi >= 70) {
        rawPairs = rawPairs.map((p) => ({ midi: p.midi - 12, degree: p.degree }));
      }
    }
  } else if (voicing === 'drop2') {
    rawPairs = [...rawPairs].sort((a, b) => a.midi - b.midi);
    if (rawPairs.length >= 4) {
      const idx = rawPairs.length - 2;
      rawPairs[idx] = { midi: rawPairs[idx].midi - 12, degree: rawPairs[idx].degree };
    }
  }

  // Optional slash bass note placed around octave 3 (below chord)
  if (bassNote) {
    const bassPc = noteNameToPitchClass(bassNote);
    const lowestMidi = Math.min(...rawPairs.map((p) => p.midi));
    let bassMidi = 48 + bassPc; // C3..B3
    while (bassMidi >= lowestMidi) {
      bassMidi -= 12;
    }
    rawPairs.push({ midi: bassMidi, degree: 'Bass' });
  }

  // Deduplicate by midi and sort ascending
  const uniqueMap = new Map<number, { midi: number; degree: string }>();
  rawPairs.forEach((p) => {
    if (!uniqueMap.has(p.midi)) {
      uniqueMap.set(p.midi, p);
    }
  });

  return Array.from(uniqueMap.values())
    .sort((a, b) => a.midi - b.midi)
    .map((p) => makeVoicedNote(p.midi, p.degree, preferFlat));
}

export function getDiatonicChords(key: NoteName, mode: 'triad' | 'seventh' = 'seventh'): DiatonicChord[] {
  const preferFlat = shouldPreferFlat(key);
  const keyPc = noteNameToPitchClass(key);
  const majorScaleOffsets = [0, 2, 4, 5, 7, 9, 11];

  const triadSpecs: Array<{
    degree: string;
    roman: string;
    quality: ChordQuality;
    fn: 'T' | 'SD' | 'D';
    fnKr: string;
  }> = [
    { degree: '1', roman: 'I', quality: 'maj', fn: 'T', fnKr: '토닉 (안정)' },
    { degree: '2', roman: 'ii', quality: 'min', fn: 'SD', fnKr: '서브도미넌트' },
    { degree: '3', roman: 'iii', quality: 'min', fn: 'T', fnKr: '토닉 대리' },
    { degree: '4', roman: 'IV', quality: 'maj', fn: 'SD', fnKr: '서브도미넌트' },
    { degree: '5', roman: 'V', quality: 'maj', fn: 'D', fnKr: '도미넌트 (긴장)' },
    { degree: '6', roman: 'vi', quality: 'min', fn: 'T', fnKr: '토닉 대리' },
    { degree: '7', roman: 'vii°', quality: 'dim', fn: 'D', fnKr: '도미넌트 대리' },
  ];

  const seventhSpecs: Array<{
    degree: string;
    roman: string;
    quality: ChordQuality;
    fn: 'T' | 'SD' | 'D';
    fnKr: string;
  }> = [
    { degree: '1', roman: 'IMaj7', quality: 'maj7', fn: 'T', fnKr: '토닉 (안정)' },
    { degree: '2', roman: 'iim7', quality: 'm7', fn: 'SD', fnKr: '서브도미넌트' },
    { degree: '3', roman: 'iiim7', quality: 'm7', fn: 'T', fnKr: '토닉 대리' },
    { degree: '4', roman: 'IVMaj7', quality: 'maj7', fn: 'SD', fnKr: '서브도미넌트' },
    { degree: '5', roman: 'V7', quality: '7', fn: 'D', fnKr: '도미넌트 (긴장)' },
    { degree: '6', roman: 'vim7', quality: 'm7', fn: 'T', fnKr: '토닉 대리' },
    { degree: '7', roman: 'viim7(b5)', quality: 'm7b5', fn: 'D', fnKr: '도미넌트 대리' },
  ];

  const specs = mode === 'triad' ? triadSpecs : seventhSpecs;

  return specs.map((spec, idx) => {
    const chordPc = (keyPc + majorScaleOffsets[idx]) % 12;
    const chordRoot = pitchClassToNoteName(chordPc, preferFlat);
    const notes = buildChord(chordRoot, spec.quality, { octave: 4 });
    return {
      degree: spec.degree,
      roman: spec.roman,
      root: chordRoot,
      quality: spec.quality,
      symbol: getChordSymbol(chordRoot, spec.quality),
      functionType: spec.fn,
      functionKorean: spec.fnKr,
      notes,
    };
  });
}

export function matchesChord(
  playedMidis: number[],
  targetRoot: NoteName,
  targetQuality: ChordQuality,
  options?: {
    requireExactInversion?: number;
    allowOctaveDoubling?: boolean;
  },
): {
  isMatch: boolean;
  missingDegrees: string[];
  extraPitchClasses: number[];
} {
  const allowOctaveDoubling = options?.allowOctaveDoubling ?? true;
  const def = CHORD_DEFINITIONS[targetQuality];
  const rootPc = noteNameToPitchClass(targetRoot);

  const expectedPairs = def.intervals.map((semi, idx) => ({
    pc: (rootPc + semi) % 12,
    degree: def.degreeLabels[idx],
  }));
  const expectedPcSet = new Set(expectedPairs.map((p) => p.pc));

  const sortedPlayed = [...playedMidis].sort((a, b) => a - b);
  const playedPcSet = new Set(sortedPlayed.map((m) => ((m % 12) + 12) % 12));

  const missingDegrees = expectedPairs
    .filter((p) => !playedPcSet.has(p.pc))
    .map((p) => p.degree);

  const extraPitchClasses = Array.from(playedPcSet).filter((pc) => !expectedPcSet.has(pc));

  let isMatch = missingDegrees.length === 0 && extraPitchClasses.length === 0;

  if (!allowOctaveDoubling && sortedPlayed.length !== expectedPairs.length) {
    isMatch = false;
  }

  if (isMatch && options?.requireExactInversion !== undefined && sortedPlayed.length > 0) {
    const inv = options.requireExactInversion % expectedPairs.length;
    const expectedBassPc = expectedPairs[inv].pc;
    const actualBassPc = ((sortedPlayed[0] % 12) + 12) % 12;
    if (actualBassPc !== expectedBassPc) {
      isMatch = false;
    }
  }

  return { isMatch, missingDegrees, extraPitchClasses };
}

export function transposeProgression(
  progressionId: string,
  key: NoteName,
  voicing: VoicingType = 'close',
  smartVoiceLeading = false,
): Array<{
  step: ProgressionStep;
  root: NoteName;
  bassNote?: NoteName;
  symbol: string;
  notes: VoicedNote[];
}> {
  const preset = PROGRESSIONS.find((p) => p.id === progressionId) ?? PROGRESSIONS[0];
  const preferFlat = shouldPreferFlat(key);
  const keyPc = noteNameToPitchClass(key);

  let prevMidis: number[] | null = null;

  return preset.steps.map((step) => {
    const rootPc = (keyPc + step.semitoneOffset) % 12;
    const root = pitchClassToNoteName(rootPc, preferFlat);
    const bassNote =
      step.bassOffset !== undefined
        ? pitchClassToNoteName((keyPc + step.bassOffset) % 12, preferFlat)
        : undefined;
    const symbol = getChordSymbol(root, step.quality, bassNote);
    const notes =
      smartVoiceLeading && prevMidis
        ? voiceLeadChord(prevMidis, root, step.quality, voicing, bassNote)
        : buildChord(root, step.quality, { octave: 4, voicing, bassNote });

    prevMidis = notes.filter((n) => n.degree !== 'Bass').map((n) => n.midi);

    return {
      step,
      root,
      bassNote,
      symbol,
      notes,
    };
  });
}

/**
 * Picks the inversion/octave placement closest to prevMidis (minimal finger jump voice leading).
 */
export function voiceLeadChord(
  prevMidis: number[],
  root: NoteName,
  quality: ChordQuality,
  voicing: VoicingType = 'close',
  bassNote?: NoteName,
): VoicedNote[] {
  if (prevMidis.length === 0) {
    return buildChord(root, quality, { octave: 4, voicing, bassNote });
  }

  const prevCenter = prevMidis.reduce((sum, m) => sum + m, 0) / prevMidis.length;
  const candidates: VoicedNote[][] = [];

  if (voicing === 'close') {
    const invMax = Math.min(3, CHORD_DEFINITIONS[quality].intervals.length - 1);
    for (const octave of [3, 4]) {
      for (let inv = 0; inv <= invMax; inv++) {
        candidates.push(buildChord(root, quality, { octave, inversion: inv, voicing: 'close', bassNote }));
      }
    }
  } else {
    for (const octave of [3, 4]) {
      candidates.push(buildChord(root, quality, { octave, voicing, bassNote }));
    }
  }

  let best = candidates[0];
  let bestScore = Number.POSITIVE_INFINITY;

  for (const cand of candidates) {
    const upper = cand.filter((n) => n.degree !== 'Bass');
    if (upper.length === 0) continue;
    const avg = upper.reduce((sum, n) => sum + n.midi, 0) / upper.length;
    // Prefer staying in comfortable middle piano register (C4=60 .. G4=67) while minimizing jump
    const centerDist = Math.abs(avg - prevCenter);
    const registerPenalty = avg < 56 ? (56 - avg) * 1.6 : avg > 72 ? (avg - 72) * 1.6 : 0;
    const score = centerDist + registerPenalty;
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  return best;
}

/**
 * Parses common chord symbols like "CMaj7", "Dm9", "G/B", "F#m7b5", "Cadd9", "Bb13"
 */
export function parseChordSymbol(input: string): {
  root: NoteName;
  quality: ChordQuality;
  bassNote?: NoteName;
} | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/^([A-Ga-g][#b]?)(.*?)(?:\/([A-Ga-g][#b]?))?$/);
  if (!match) return null;

  const normalizeNote = (raw: string): NoteName | null => {
    const formatted = raw[0].toUpperCase() + (raw[1] ?? '');
    return formatted in NOTE_TO_PC ? (formatted as NoteName) : null;
  };

  const root = normalizeNote(match[1]);
  if (!root) return null;

  const bassNote = match[3] ? normalizeNote(match[3]) ?? undefined : undefined;
  const rawQual = match[2].trim().replace(/\s+/g, '');
  const lower = rawQual.toLowerCase();

  let quality: ChordQuality = 'maj';
  if (lower === '' || lower === 'maj' || lower === 'majar') quality = 'maj';
  else if (lower === 'm' || lower === 'min' || lower === '-') quality = 'min';
  else if (lower === 'maj7' || lower === 'm7+' || rawQual === 'M7' || lower === '△7' || lower === 'delta7')
    quality = 'maj7';
  else if (lower === 'maj9' || rawQual === 'M9') quality = 'maj9';
  else if (lower === 'm7b5' || lower === 'm7(b5)' || lower === 'ø' || lower === 'ø7') quality = 'm7b5';
  else if (lower === 'mmaj7' || lower === 'm(maj7)' || lower === 'minmaj7') quality = 'mMaj7';
  else if (lower === 'm9' || lower === 'min9') quality = 'm9';
  else if (lower === 'm7' || lower === 'min7' || lower === '-7') quality = 'm7';
  else if (lower === 'm6' || lower === 'min6') quality = 'm6';
  else if (lower === 'dim7' || lower === '°7') quality = 'dim7';
  else if (lower === 'dim' || lower === '°') quality = 'dim';
  else if (lower === 'aug' || lower === '+') quality = 'aug';
  else if (lower === 'sus4' || lower === 'sus') quality = 'sus4';
  else if (lower === 'sus2') quality = 'sus2';
  else if (lower === 'add9' || lower === '2') quality = 'add9';
  else if (lower === '7b9' || lower === '7(b9)') quality = '7b9';
  else if (lower === '13') quality = '13';
  else if (lower === '9') quality = '9';
  else if (lower === '6') quality = '6';
  else if (lower === '7') quality = '7';
  else return null;

  return { root, quality, bassNote };
}
