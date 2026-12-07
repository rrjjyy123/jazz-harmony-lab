import type { ChordQuality, NoteName, VoicingType } from '../lib/harmony';

export interface LessonExample {
  label: string;
  root: NoteName;
  quality: ChordQuality;
  inversion?: number;
  voicing?: VoicingType;
  bassNote?: NoteName;
  note: string;
}

export interface CurriculumLesson {
  id: string;
  stage: number;
  stageTitle: string;
  badge: string;
  title: string;
  subtitle: string;
  summary: string;
  keyPoints: string[];
  practiceGoal: string;
  examples: LessonExample[];
  drillPreset: {
    keys: NoteName[];
    qualities: ChordQuality[];
    requireInversion?: boolean;
    label: string;
  };
}

export const CURRICULUM_LESSONS: CurriculumLesson[] = [
  {
    id: 'stage1-triads',
    stage: 1,
    stageTitle: 'Stage 1 · 기초 화성 (현재 진도)',
    badge: '현재 복습',
    title: '3화음(Triads) 완벽 정리 (12키)',
    subtitle: 'Major · minor · aug · dim · sus4의 뼈대와 소리 색깔',
    summary:
      '가요 반주의 가장 기본이 되는 3음 코드입니다. C 기준으로 먼저 감을 잡은 뒤, 위에서 기준음(Key)을 D·E·F·G·A·B 등으로 바꿔가며 12키 전체로 확장해 보세요.',
    keyPoints: [
      'Major(장3화음): R - 장3도(4반음) - 완전5도(7반음) → 밝고 안정적인 소리 (C-E-G)',
      'minor(단3화음): Major에서 3음만 반음 내림(b3) → 서정적이고 차분한 소리 (C-Eb-G)',
      'sus4: 3음 대신 완전4도(F)를 눌러 긴장감을 만들고 3음으로 해결 (발라드 필수)',
      'aug(#5) / dim(b3, b5): 코드와 코드 사이를 이어주는 경과 화음으로 자주 등장',
    ],
    practiceGoal: 'C 기준 5가지 3화음을 보자마자 2초 안에 누르고 소리 차이를 구분해 보세요.',
    examples: [
      { label: 'C (Major)', root: 'C', quality: 'maj', note: '가장 기본이 되는 밝은 3화음 (C-E-G)' },
      { label: 'Cm (minor)', root: 'C', quality: 'min', note: '3음 E를 Eb으로 반음 내린 서정적 사운드' },
      { label: 'Csus4', root: 'C', quality: 'sus4', note: 'E 대신 F를 눌러 여운을 주는 발라드 단골 코드' },
      { label: 'Caug', root: 'C', quality: 'aug', note: '5음 G를 G#으로 올려 몽환적이고 확장되는 느낌' },
      { label: 'Cdim', root: 'C', quality: 'dim', note: '3음과 5음을 모두 반음 내려 강한 긴장감 형성' },
    ],
    drillPreset: {
      keys: ['C'],
      qualities: ['maj', 'min', 'sus4', 'aug', 'dim'],
      label: 'C키 3화음 집중 드릴',
    },
  },
  {
    id: 'stage1-sevenths',
    stage: 1,
    stageTitle: 'Stage 1 · 기초 화성 (현재 진도)',
    badge: '현재 복습',
    title: '4화음(7th Chords) 마스터 (12키)',
    subtitle: '세련된 가요·재즈 사운드의 출발점: Maj7 · m7 · 7 · m7(b5) · dim7',
    summary:
      '실용음악과 가요 반주에서는 3화음 위에 7음을 얹은 4화음이 기본 언어입니다. 기준음을 자유롭게 바꿔보며 3음과 7음(가이드톤)이 만드는 색채를 익혀보세요.',
    keyPoints: [
      'CMaj7 (장7화음): C-E-G-B — 따뜻하고 세련된 발라드·시티팝 토닉 사운드',
      'Cm7 (단7화음): C-Eb-G-Bb — 부드럽고 몽환적인 R&B·발라드 핵심 코드',
      'C7 (도미넌트7): C-E-G-Bb — 장3도(E)와 단7도(Bb)가 트라이톤(증4도)을 만들어 해결하려는 강한 힘',
      'Cm7(b5) (하프 디미니시): C-Eb-Gb-Bb — 마이너 ii-V-i 진행의 시작점',
      'Cdim7 (풀 디미니시): C-Eb-Gb-A(Bbb) — 단3도씩 4등분된 대칭 구조, 패싱 코드로 활약',
    ],
    practiceGoal: 'C 기준 4화음 5종을 번갈아 누르며 7음(B vs Bb vs A)의 색채 변화를 귀로 기억하세요.',
    examples: [
      { label: 'CMaj7', root: 'C', quality: 'maj7', note: 'C-E-G-B · 부드럽고 세련된 메이저 7th' },
      { label: 'Cm7', root: 'C', quality: 'm7', note: 'C-Eb-G-Bb · 가요/R&B에서 가장 많이 쓰이는 마이너 7th' },
      { label: 'C7', root: 'C', quality: '7', note: 'C-E-G-Bb · F로 해결하고 싶은 강한 이끌림(트라이톤)' },
      { label: 'Cm7(b5)', root: 'C', quality: 'm7b5', note: 'C-Eb-Gb-Bb · 마이너 투파이브원의 ii 코드' },
      { label: 'Cdim7', root: 'C', quality: 'dim7', note: 'C-Eb-Gb-A · 반음 상행 패싱 코드 (예: C → C#dim7 → Dm7)' },
    ],
    drillPreset: {
      keys: ['C'],
      qualities: ['maj7', 'm7', '7', 'm7b5', 'dim7'],
      label: 'C키 4화음 집중 드릴',
    },
  },
  {
    id: 'stage2-diatonic',
    stage: 2,
    stageTitle: 'Stage 2 · 12키 & 다이아토닉',
    badge: '다음 단계',
    title: '다이아토닉 코드와 기능화성 (T · SD · D)',
    subtitle: '한 키(Key) 안에 들어있는 7개의 가족 코드와 역할',
    summary:
      '메이저 스케일의 각 음 위에 3도씩 쌓으면 7개의 다이아토닉 코드가 만들어집니다. 어떤 키로 옮겨도 코드의 성질 순서는 항상 같습니다.',
    keyPoints: [
      '공식 암기: Imaj7 - iim7 - iiim7 - IVmaj7 - V7 - vim7 - viim7(b5)',
      '토닉(T, 안정): Imaj7, iiim7, vim7 — 집으로 돌아온 듯한 편안함',
      '서브도미넌트(SD, 출발/확장): IVmaj7, iim7 — 분위기를 띄우고 도미넌트로 연결',
      '도미넌트(D, 긴장/해결): V7, viim7(b5) — 토닉으로 돌아가고 싶은 강한 추진력',
    ],
    practiceGoal: 'C키 7개 다이아토닉 코드를 순서대로 쳐보고, F키·G키로도 확장해 보세요.',
    examples: [
      { label: 'I (CMaj7)', root: 'C', quality: 'maj7', note: '토닉(T) · 곡의 중심이자 안식처' },
      { label: 'ii (Dm7)', root: 'D', quality: 'm7', note: '서브도미넌트(SD) · V7으로 자연스럽게 이어주는 다리' },
      { label: 'iii (Em7)', root: 'E', quality: 'm7', note: '토닉 대리(T) · I보다 살짝 아련한 느낌' },
      { label: 'IV (FMaj7)', root: 'F', quality: 'maj7', note: '서브도미넌트(SD) · 발라드 후렴을 여는 대표 코드' },
      { label: 'V (G7)', root: 'G', quality: '7', note: '도미넌트(D) · C로 강하게 해결' },
      { label: 'vi (Am7)', root: 'A', quality: 'm7', note: '토닉 대리(T) · 감성적인 가요의 핵심 마이너' },
    ],
    drillPreset: {
      keys: ['C', 'F', 'G'],
      qualities: ['maj7', 'm7', '7'],
      label: 'C·F·G키 다이아토닉 드릴',
    },
  },
  {
    id: 'stage2-inversions',
    stage: 2,
    stageTitle: 'Stage 2 · 12키 & 다이아토닉',
    badge: '반주 핵심',
    title: '코드 전위(자리바꿈)와 부드러운 연결',
    subtitle: '손이 점프하지 않고 물 흐르듯 이어지는 보이스리딩의 비밀',
    summary:
      '코드를 기본 위치로만 치면 손이 크게 점프하고 사운드가 뚝뚝 끊깁니다. 전위(1전위·2전위·3전위)를 쓰면 공통음을 유지하면서 세련된 반주가 됩니다.',
    keyPoints: [
      '기본 위치(Root): C-E-G → 1전위: E-G-C → 2전위: G-C-E',
      '보이스리딩 원칙: 다음 코드와 겹치는 음(공통음)은 그대로 두고, 나머지 음만 가장 가까운 칸으로 이동',
      '예시: C(C-E-G) → F(C-F-A, 2전위) → G(B-D-G, 1전위) → C(C-E-G)',
      '왼손은 근음(Bass)을 잡고, 오른손은 전위로 중앙 음역대(C4~C5)에 모아 치면 프로 같은 밸런스가 나옵니다.',
    ],
    practiceGoal: 'CMaj7의 기본위치·1전위·2전위·3전위를 눌러보며 손 모양을 익혀보세요.',
    examples: [
      { label: 'CMaj7 (기본)', root: 'C', quality: 'maj7', inversion: 0, note: 'C-E-G-B · 가장 아래음이 근음 C' },
      { label: 'CMaj7 (1전위)', root: 'C', quality: 'maj7', inversion: 1, note: 'E-G-B-C · 3음 E가 가장 아래' },
      { label: 'CMaj7 (2전위)', root: 'C', quality: 'maj7', inversion: 2, note: 'G-B-C-E · 5음 G가 아래, B-C 반음 부딪힘이 매력적' },
      { label: 'CMaj7 (3전위)', root: 'C', quality: 'maj7', inversion: 3, note: 'B-C-E-G · 7음 B가 아래' },
    ],
    drillPreset: {
      keys: ['C', 'G', 'F', 'Bb'],
      qualities: ['maj', 'min', 'maj7', 'm7'],
      label: '주요 4키 3·4화음 확장 드릴',
    },
  },
  {
    id: 'stage3-voicing-tension',
    stage: 3,
    stageTitle: 'Stage 3 · 재즈 보이싱 & 텐션',
    badge: '세련된 사운드',
    title: '가이드톤 · 텐션(9, 13) · 재즈 보이싱',
    subtitle: '가요 발라드와 재즈 피아노가 확 달라지는 결정적 한 끗',
    summary:
      '4화음 위에 9음(2음), 11음(4음), 13음(6음) 같은 텐션을 얹고, 근음을 왼손이나 베이스에 맡긴 루트리스(Rootless) / 쉘(Shell) 보이싱을 쓰면 단번에 세련된 사운드가 됩니다.',
    keyPoints: [
      '가이드톤(3음, 7음): 코드의 성격을 결정하는 핵심 2음. 쉘 보이싱은 R + 3 + 7만 눌러 깔끔한 사운드를 만듭니다.',
      '텐션 9th: 거의 모든 Maj7, m7, 7 코드에 가장 안전하고 예쁘게 어울리는 만능 텐션 (예: CMaj9, Dm9)',
      '루트리스 A형(3-5-7-9) / B형(7-9-3-5): 왼손 하나로 풍성한 재즈 컴핑을 할 때 필수',
      'ii-V-I 연결 시 Dm9(A형: F-A-C-E) → G13(B형: F-A-B-E) → CMaj9(A형: E-G-B-D)는 손가락 1~2개만 움직여 해결됩니다!',
    ],
    practiceGoal: 'Dm9 → G13 → CMaj9의 루트리스 보이싱 소리를 들어보고 손 이동이 얼마나 적은지 확인해 보세요.',
    examples: [
      { label: 'Dm9 (Rootless A)', root: 'D', quality: 'm9', voicing: 'rootlessA', note: 'F-A-C-E · 근음 D 없이 3-5-7-9로 풍성하게' },
      { label: 'G13 (Rootless B)', root: 'G', quality: '13', voicing: 'rootlessB', note: 'F-A-B-E · Dm9에서 C→B 한 음만 내려오면 완성!' },
      { label: 'CMaj9 (Rootless A)', root: 'C', quality: 'maj9', voicing: 'rootlessA', note: 'E-G-B-D · 부드럽고 고급스러운 발라드/재즈 종지' },
      { label: 'Cadd9 (가요 필수)', root: 'C', quality: 'add9', voicing: 'close', note: 'C-D-E-G · 7음 없이 9음만 더해 맑고 대중적인 발라드 느낌' },
    ],
    drillPreset: {
      keys: ['C', 'F', 'Bb', 'Eb', 'G', 'D'],
      qualities: ['maj7', 'm7', '7', 'maj9', 'm9', 'add9'],
      label: '재즈 & 가요 텐션 6키 드릴',
    },
  },
  {
    id: 'stage4-reharm',
    stage: 4,
    stageTitle: 'Stage 4 · 실전 가요 & 리하모니',
    badge: '고급 응용',
    title: '세컨더리 도미넌트 & 모달 인터체인지',
    subtitle: '다이아토닉을 벗어나 가요의 감정을 극대화하는 화성 테크닉',
    summary:
      '우리가 좋아하는 감성적인 K-pop 발라드와 시티팝은 다이아토닉 코드 사이에 잠깐 다른 조의 코드를 빌려와 드라마틱한 색채를 만듭니다.',
    keyPoints: [
      '세컨더리 도미넌트: 다음 코드를 임시 1도로 보고 그 앞의 V7을 삽입 (예: C → A7 → Dm7 → G7 → C)',
      '모달 인터체인지 (서브도미넌트 마이너): C메이저 곡에서 C마이너의 ivm7(Fm7)을 빌려와 아련한 감정선 연출',
      '분수 코드 (Slash Chord): 베이스가 순차 하행하도록 설계 (예: C → G/B → Am7 → G → F)',
      '가요 코드 진행 플레이어 탭에서 4536251, 캐논, 모달 발라드를 직접 들으며 따라 쳐보세요.',
    ],
    practiceGoal: 'FMaj7 → Fm7 → CMaj7 (IV → ivm → I)의 감성적인 반음 하행(A → Ab → G)을 직접 눌러 느껴보세요.',
    examples: [
      { label: 'A7 (V7/ii)', root: 'A', quality: '7', note: 'Dm7으로 강하게 이끌어주는 세컨더리 도미넌트' },
      { label: 'Fm7 (ivm7)', root: 'F', quality: 'm7', note: 'C키에서 빌려온 모달 인터체인지 · 발라드 눈물 포인트' },
      { label: 'G/B (분수코드)', root: 'G', quality: 'maj', bassNote: 'B', note: 'C → G/B → Am7으로 베이스가 C-B-A 순차 하행' },
      { label: 'G7(b9)', root: 'G', quality: '7b9', note: '단조(마이너)로 해결할 때 드라마틱한 긴장감을 주는 얼터드 텐션' },
    ],
    drillPreset: {
      keys: ['C', 'G', 'D', 'A', 'F', 'Bb', 'Eb', 'Ab'],
      qualities: ['maj7', 'm7', '7', 'm7b5', 'dim7', '7b9'],
      label: '12키 실전 리하모니 드릴',
    },
  },
];
