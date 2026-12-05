import React, { useMemo, useState } from 'react';
import { CheckCircle2, Ear, Flame, Play, Volume2, XCircle } from 'lucide-react';
import { pianoAudio } from '../lib/audio';
import {
  buildChord,
  CHORD_DEFINITIONS,
  CIRCLE_OF_FIFTHS,
  getChordSymbol,
  type ChordQuality,
  type NoteName,
} from '../lib/harmony';
import { PianoKeyboard } from './PianoKeyboard';

type EarMode = 'triad' | 'seventh' | 'mixed';

const MODE_OPTIONS: Array<{ id: EarMode; label: string; qualities: ChordQuality[] }> = [
  { id: 'triad', label: '3화음 청음 (M / m / sus4 / aug / dim)', qualities: ['maj', 'min', 'sus4', 'aug', 'dim'] },
  { id: 'seventh', label: '4화음 청음 (Maj7 / m7 / 7 / m7b5 / dim7)', qualities: ['maj7', 'm7', '7', 'm7b5', 'dim7'] },
  { id: 'mixed', label: '가요 핵심 6종 (M / m / Maj7 / m7 / 7 / add9)', qualities: ['maj', 'min', 'maj7', 'm7', '7', 'add9'] },
];

interface EarQuestion {
  root: NoteName;
  quality: ChordQuality;
}

function makeQuestion(mode: EarMode, fixedC: boolean, prev?: EarQuestion): EarQuestion {
  const spec = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];
  const roots: NoteName[] = fixedC ? ['C'] : CIRCLE_OF_FIFTHS;
  for (let i = 0; i < 8; i++) {
    const root = roots[Math.floor(Math.random() * roots.length)];
    const quality = spec.qualities[Math.floor(Math.random() * spec.qualities.length)];
    if (!prev || prev.quality !== quality || (!fixedC && prev.root !== root)) {
      return { root, quality };
    }
  }
  return { root: roots[0], quality: spec.qualities[0] };
}

export const EarTrainingView: React.FC = () => {
  const [mode, setMode] = useState<EarMode>('seventh');
  const [fixedC, setFixedC] = useState<boolean>(true);
  const [question, setQuestion] = useState<EarQuestion>(() => makeQuestion('seventh', true));
  const [picked, setPicked] = useState<ChordQuality | null>(null);
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  const modeSpec = useMemo(
    () => MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0],
    [mode],
  );

  const notes = useMemo(
    () => buildChord(question.root, question.quality, { octave: 4 }),
    [question],
  );

  const playQuestion = (arpeggioMs = 30) => {
    pianoAudio.playChord(
      notes.map((n) => n.midi),
      { arpeggioMs, durationSec: 2.2 },
    );
  };

  const handleModeChange = (nextMode: EarMode) => {
    setMode(nextMode);
    const nextQ = makeQuestion(nextMode, fixedC);
    setQuestion(nextQ);
    setPicked(null);
    const nextNotes = buildChord(nextQ.root, nextQ.quality, { octave: 4 });
    pianoAudio.playChord(nextNotes.map((n) => n.midi), { arpeggioMs: 32, durationSec: 2.1 });
  };

  const handleToggleFixedC = (val: boolean) => {
    setFixedC(val);
    const nextQ = makeQuestion(mode, val);
    setQuestion(nextQ);
    setPicked(null);
  };

  const handlePick = (choice: ChordQuality) => {
    if (picked !== null) return;
    setPicked(choice);
    const ok = choice === question.quality;
    setStats((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }));
    setStreak((st) => (ok ? st + 1 : 0));
  };

  const handleNext = () => {
    const nextQ = makeQuestion(mode, fixedC, question);
    setQuestion(nextQ);
    setPicked(null);
    const nextNotes = buildChord(nextQ.root, nextQ.quality, { octave: 4 });
    pianoAudio.playChord(nextNotes.map((n) => n.midi), { arpeggioMs: 32, durationSec: 2.1 });
  };

  const isCorrect = picked !== null && picked === question.quality;
  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const def = CHORD_DEFINITIONS[question.quality];

  return (
    <div className="space-y-6">
      {/* Mode & Key selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {MODE_OPTIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeChange(m.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                mode === m.id
                  ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          <button
            type="button"
            onClick={() => handleToggleFixedC(true)}
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              fixedC ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            C 기준 고정
          </button>
          <button
            type="button"
            onClick={() => handleToggleFixedC(false)}
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              !fixedC ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            12키 랜덤
          </button>
        </div>
      </div>

      {/* Main Ear Training Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
              <Ear className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                청음 훈련 (Ear Training)
              </div>
              <h2 className="text-xl font-bold text-white">소리를 듣고 코드의 성질을 맞춰보세요</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                연속
              </div>
              <div className="text-lg font-bold text-white">{streak}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-center">
              <div className="text-xs text-slate-400">정답률</div>
              <div className="text-lg font-bold text-emerald-400">{accuracy}%</div>
            </div>
          </div>
        </div>

        {/* Audio Play Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
          <button
            type="button"
            onClick={() => playQuestion(0)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-400/15 transition hover:bg-amber-300"
          >
            <Volume2 className="h-5 w-5" />
            코드 듣기 (동시 타건)
          </button>
          <button
            type="button"
            onClick={() => playQuestion(110)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
          >
            <Play className="h-4 w-4 text-sky-400" />
            아르페지오로 듣기
          </button>
        </div>

        {/* Answer Choice Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {modeSpec.qualities.map((q) => {
            const qDef = CHORD_DEFINITIONS[q];
            const isAnswer = q === question.quality;
            const isPicked = picked === q;

            let btnStyle =
              'border-slate-800 bg-slate-950/60 text-slate-100 hover:border-amber-400/60 hover:bg-slate-900';
            if (picked !== null) {
              if (isAnswer) {
                btnStyle = 'border-emerald-400 bg-emerald-500/20 text-emerald-200';
              } else if (isPicked && !isAnswer) {
                btnStyle = 'border-rose-400 bg-rose-500/20 text-rose-200';
              } else {
                btnStyle = 'border-slate-800/60 bg-slate-950/30 text-slate-500';
              }
            }

            return (
              <button
                key={q}
                type="button"
                disabled={picked !== null}
                onClick={() => handlePick(q)}
                className={`rounded-xl border p-4 text-center transition ${btnStyle}`}
              >
                <div className="text-lg font-extrabold">{qDef.label}</div>
                <div className="mt-1 text-[11px] opacity-80">{qDef.formula}</div>
              </button>
            );
          })}
        </div>

        {/* Result & Keyboard Reveal */}
        {picked !== null && (
          <div className="mt-5 space-y-4">
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                isCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-400" />
                )}
                <span>
                  {isCorrect ? '정답입니다!' : '오답입니다.'} 정답은{' '}
                  <strong className="text-white">
                    {getChordSymbol(question.root, question.quality)} ({def.koreanName})
                  </strong>
                  입니다.
                </span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                다음 문제 듣기 →
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="mb-3 text-xs text-slate-300">
                💡 {def.description} ({notes.map((n) => `${n.noteName}(${n.degree})`).join(' · ')})
              </p>
              <PianoKeyboard startMidi={48} endMidi={83} highlightedNotes={notes} showLabels="both" compact />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
