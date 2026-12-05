import React, { useMemo, useState } from 'react';
import { Layers, Play, Volume2 } from 'lucide-react';
import { pianoAudio } from '../lib/audio';
import {
  buildChord,
  CHORD_DEFINITIONS,
  CIRCLE_OF_FIFTHS,
  getChordSymbol,
  getDiatonicChords,
  type ChordQuality,
  type NoteName,
  type VoicingType,
} from '../lib/harmony';
import { CircleOfFifthsWheel } from './CircleOfFifthsWheel';
import { PianoKeyboard } from './PianoKeyboard';

const VOICING_OPTIONS: Array<{ id: VoicingType; label: string; desc: string }> = [
  { id: 'close', label: '기본 (Close)', desc: '가장 기본적인 밀집 화음' },
  { id: 'shell', label: '쉘 보이싱 (Shell)', desc: '근음 + 3음 + 7음 핵심 3음' },
  { id: 'rootlessA', label: '루트리스 A형', desc: '근음 생략 · 3-5-7-9 재즈 컴핑' },
  { id: 'rootlessB', label: '루트리스 B형', desc: '근음 생략 · 7-9-3-5 부드러운 연결' },
  { id: 'drop2', label: 'Drop 2', desc: '위에서 둘째 음을 한 옥타브 아래로 펼침' },
];

const CATEGORIES: Array<{ id: 'triad' | 'seventh' | 'tension'; label: string }> = [
  { id: 'triad', label: '3화음 (Triads)' },
  { id: 'seventh', label: '4화음 (7th / 6th)' },
  { id: 'tension', label: '텐션 · 확장 (9 / 13)' },
];

export const ChordLabView: React.FC = () => {
  const [root, setRoot] = useState<NoteName>('C');
  const [quality, setQuality] = useState<ChordQuality>('maj7');
  const [inversion, setInversion] = useState<number>(0);
  const [voicing, setVoicing] = useState<VoicingType>('close');
  const [diatonicMode, setDiatonicMode] = useState<'triad' | 'seventh'>('seventh');

  const def = CHORD_DEFINITIONS[quality];
  const symbol = getChordSymbol(root, quality);

  const notes = useMemo(
    () => buildChord(root, quality, { octave: 4, inversion, voicing }),
    [root, quality, inversion, voicing],
  );

  const diatonicChords = useMemo(
    () => getDiatonicChords(root, diatonicMode),
    [root, diatonicMode],
  );

  const playCurrent = (arpeggioMs = 28) => {
    pianoAudio.playChord(
      notes.map((n) => n.midi),
      { arpeggioMs, durationSec: 2.2 },
    );
  };

  const handleSelectRoot = (nextRoot: NoteName) => {
    setRoot(nextRoot);
    const nextNotes = buildChord(nextRoot, quality, { octave: 4, inversion, voicing });
    pianoAudio.playChord(
      nextNotes.map((n) => n.midi),
      { arpeggioMs: 28, durationSec: 1.8 },
    );
  };

  const handleSelectQuality = (nextQuality: ChordQuality) => {
    setQuality(nextQuality);
    setInversion(0);
    const nextNotes = buildChord(root, nextQuality, { octave: 4, inversion: 0, voicing });
    pianoAudio.playChord(
      nextNotes.map((n) => n.midi),
      { arpeggioMs: 28, durationSec: 1.8 },
    );
  };

  const handleSelectVoicing = (nextVoicing: VoicingType) => {
    setVoicing(nextVoicing);
    const nextNotes = buildChord(root, quality, { octave: 4, inversion, voicing: nextVoicing });
    pianoAudio.playChord(
      nextNotes.map((n) => n.midi),
      { arpeggioMs: 28, durationSec: 1.8 },
    );
  };

  const handleSelectInversion = (inv: number) => {
    setInversion(inv);
    setVoicing('close');
    const nextNotes = buildChord(root, quality, { octave: 4, inversion: inv, voicing: 'close' });
    pianoAudio.playChord(
      nextNotes.map((n) => n.midi),
      { arpeggioMs: 28, durationSec: 1.8 },
    );
  };

  const maxInversion = Math.min(3, Math.max(0, def.intervals.length - 1));

  return (
    <div className="space-y-6">
      {/* Top explorer card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              코드 & 보이싱 연구실
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <h2 className="text-4xl font-black text-white">{symbol}</h2>
              <span className="text-sm font-medium text-slate-300">{def.koreanName}</span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs text-amber-200">
                {def.formula}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-300">{def.description}</p>
            <p className="mt-1 text-xs text-sky-300">💡 가요 반주 팁: {def.kpopTip}</p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => playCurrent(0)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              <Volume2 className="h-4 w-4" />
              동시 연주
            </button>
            <button
              type="button"
              onClick={() => playCurrent(95)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-700"
            >
              <Play className="h-4 w-4 text-sky-400" />
              아르페지오
            </button>
          </div>
        </div>

        {/* Voiced notes pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {notes.map((n) => (
            <button
              key={n.midi}
              type="button"
              onClick={() => pianoAudio.playNote(n.midi)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                n.isRoot
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                  : n.isGuideTone
                    ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                    : 'border-violet-400/40 bg-violet-400/15 text-violet-200'
              }`}
            >
              <span>{n.noteName}{n.octave}</span>
              <span className="rounded bg-slate-950/60 px-1 py-0.5 font-mono text-[10px]">{n.degree}</span>
            </button>
          ))}
        </div>

        {/* Keyboard */}
        <div className="mt-5">
          <PianoKeyboard startMidi={48} endMidi={83} highlightedNotes={notes} showLabels="both" />
        </div>

        {/* Controls grid */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Root selector (Circle of Fifths) */}
          <div className="lg:col-span-5">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. 근음 선택 (5도권 순서)
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {CIRCLE_OF_FIFTHS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleSelectRoot(k)}
                  className={`rounded-lg border py-2 text-sm font-bold transition ${
                    root === k
                      ? 'border-amber-400 bg-amber-400 text-slate-950'
                      : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Voicing & Inversion */}
            <div className="mt-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                2. 보이싱 & 전위(자리바꿈)
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {VOICING_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVoicing(v.id)}
                    title={v.desc}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition ${
                      voicing === v.id
                        ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[0, 1, 2, 3].map((inv) => {
                  const disabled = inv > maxInversion;
                  return (
                    <button
                      key={inv}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectInversion(inv)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        disabled
                          ? 'cursor-not-allowed border-slate-800/50 bg-slate-950/30 text-slate-600'
                          : voicing === 'close' && inversion === inv
                            ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                            : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {inv === 0 ? '기본위치' : `${inv}전위`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quality selector */}
          <div className="space-y-3 lg:col-span-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              3. 코드 성질 선택
            </div>
            {CATEGORIES.map((cat) => {
              const items = Object.values(CHORD_DEFINITIONS).filter((d) => d.category === cat.id);
              return (
                <div key={cat.id}>
                  <div className="mb-1.5 text-[11px] font-medium text-slate-500">{cat.label}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((item) => (
                      <button
                        key={item.quality}
                        type="button"
                        onClick={() => handleSelectQuality(item.quality)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          quality === item.quality
                            ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                            : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Diatonic chords table + Circle of Fifths Wheel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-4">
          <h3 className="text-base font-bold text-white">5도권 (Circle of Fifths)</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            바깥쪽은 메이저 키, 안쪽은 나란한조(마이너)입니다. 클릭해 12키를 자유롭게 탐색하세요.
          </p>
          <div className="mt-4">
            <CircleOfFifthsWheel selectedKey={root} onSelectKey={handleSelectRoot} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">{root} Major 다이아토닉 코드 가족</h3>
              <p className="text-xs text-slate-400">
                클릭하면 해당 코드의 소리를 듣고 위 건반에서 바로 확인할 수 있습니다.
              </p>
            </div>
            <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              {(['triad', 'seventh'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDiatonicMode(m)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    diatonicMode === m ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m === 'triad' ? '3화음' : '4화음 (7th)'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {diatonicChords.map((dc) => {
              const funcColor =
                dc.functionType === 'T'
                  ? 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10'
                  : dc.functionType === 'SD'
                    ? 'text-sky-300 border-sky-500/30 bg-sky-500/10'
                    : 'text-rose-300 border-rose-500/30 bg-rose-500/10';
              return (
                <button
                  key={dc.roman}
                  type="button"
                  onClick={() => {
                    setRoot(dc.root);
                    setQuality(dc.quality);
                    setInversion(0);
                    setVoicing('close');
                    pianoAudio.playChord(
                      dc.notes.map((n) => n.midi),
                      { arpeggioMs: 32, durationSec: 2.0 },
                    );
                  }}
                  className="flex flex-col items-start rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-left transition hover:border-amber-400/60 hover:bg-slate-900"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">{dc.roman}</span>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${funcColor}`}>
                      {dc.functionType}
                    </span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold text-white">{dc.symbol}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500">{dc.functionKorean}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {dc.notes.map((n) => n.noteName).join(' ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
