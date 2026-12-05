import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Flame, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { pianoAudio } from '../lib/audio';
import {
  buildChord,
  CHORD_DEFINITIONS,
  CIRCLE_OF_FIFTHS,
  getChordSymbol,
  matchesChord,
  midiToNoteName,
  shouldPreferFlat,
  type ChordQuality,
  type NoteName,
} from '../lib/harmony';
import { PianoKeyboard } from './PianoKeyboard';

export interface DrillConfig {
  keys: NoteName[];
  qualities: ChordQuality[];
  label: string;
}

interface QuizDrillViewProps {
  initialConfig?: DrillConfig | null;
  masteryMap: Record<string, { correct: number; attempts: number }>;
  onRecordResult: (chordId: string, isCorrect: boolean) => void;
}

const PRESETS: DrillConfig[] = [
  { label: 'C키 3화음', keys: ['C'], qualities: ['maj', 'min', 'sus4', 'aug', 'dim'] },
  { label: 'C키 4화음 (7th)', keys: ['C'], qualities: ['maj7', 'm7', '7', 'm7b5', 'dim7'] },
  { label: 'C키 3·4화음 전체', keys: ['C'], qualities: ['maj', 'min', 'sus4', 'maj7', 'm7', '7', 'm7b5', 'dim7'] },
  { label: '주요 4키 (C·F·G·Bb)', keys: ['C', 'F', 'G', 'Bb'], qualities: ['maj', 'min', 'maj7', 'm7', '7'] },
  { label: '12키 4화음 챌린지', keys: CIRCLE_OF_FIFTHS, qualities: ['maj7', 'm7', '7', 'm7b5'] },
  { label: '재즈 텐션 (9·13·add9)', keys: ['C', 'F', 'G', 'D', 'Bb', 'Eb'], qualities: ['maj9', 'm9', '9', '13', 'add9'] },
];

interface Question {
  root: NoteName;
  quality: ChordQuality;
}

function pickNextQuestion(config: DrillConfig, prev?: Question): Question {
  for (let i = 0; i < 8; i++) {
    const root = config.keys[Math.floor(Math.random() * config.keys.length)];
    const quality = config.qualities[Math.floor(Math.random() * config.qualities.length)];
    if (!prev || prev.root !== root || prev.quality !== quality) {
      return { root, quality };
    }
  }
  return { root: config.keys[0], quality: config.qualities[0] };
}

export const QuizDrillView: React.FC<QuizDrillViewProps> = ({
  initialConfig,
  masteryMap,
  onRecordResult,
}) => {
  const [config, setConfig] = useState<DrillConfig>(initialConfig ?? PRESETS[1]);
  const [question, setQuestion] = useState<Question>(() => pickNextQuestion(initialConfig ?? PRESETS[1]));
  const [selectedMidis, setSelectedMidis] = useState<number[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [feedback, setFeedback] = useState<{ status: 'idle' | 'correct' | 'wrong'; message: string }>({
    status: 'idle',
    message: '건반에서 코드의 구성음을 모두 선택(토글)한 뒤 [정답 확인]을 누르세요.',
  });
  const [streak, setStreak] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
      const q = pickNextQuestion(initialConfig);
      setQuestion(q);
      setSelectedMidis([]);
      setShowAnswer(false);
      setFeedback({ status: 'idle', message: '건반에서 코드의 구성음을 모두 선택해 보세요.' });
    }
  }, [initialConfig]);

  const targetNotes = useMemo(
    () => buildChord(question.root, question.quality, { octave: 4 }),
    [question],
  );
  const def = CHORD_DEFINITIONS[question.quality];
  const symbol = getChordSymbol(question.root, question.quality);

  const handleToggleKey = useCallback((midi: number) => {
    setSelectedMidis((prev) =>
      prev.includes(midi) ? prev.filter((m) => m !== midi) : [...prev, midi].sort((a, b) => a - b),
    );
  }, []);

  const handleCheck = () => {
    if (selectedMidis.length === 0) {
      setFeedback({ status: 'wrong', message: '먼저 건반에서 음을 눌러주세요!' });
      return;
    }
    const result = matchesChord(selectedMidis, question.root, question.quality, {
      allowOctaveDoubling: true,
    });

    const chordId = `${question.root}:${question.quality}`;
    onRecordResult(chordId, result.isMatch);
    setSessionStats((s) => ({ correct: s.correct + (result.isMatch ? 1 : 0), total: s.total + 1 }));

    if (result.isMatch) {
      setStreak((st) => st + 1);
      setShowAnswer(true);
      pianoAudio.playChord(
        targetNotes.map((n) => n.midi),
        { arpeggioMs: 35, durationSec: 2.0 },
      );
      setFeedback({
        status: 'correct',
        message: `정답입니다! ${symbol} (${targetNotes.map((n) => n.noteName).join(' - ')})`,
      });
    } else {
      setStreak(0);
      const missingText =
        result.missingDegrees.length > 0 ? `빠진 도수: ${result.missingDegrees.join(', ')}` : '';
      const extraText =
        result.extraPitchClasses.length > 0
          ? `불필요한 음: ${result.extraPitchClasses
              .map((pc) => midiToNoteName(60 + pc, shouldPreferFlat(question.root)))
              .join(', ')}`
          : '';
      setFeedback({
        status: 'wrong',
        message: `아쉬워요! ${[missingText, extraText].filter(Boolean).join(' / ')}`,
      });
    }
  };

  const handleNext = () => {
    const nextQ = pickNextQuestion(config, question);
    setQuestion(nextQ);
    setSelectedMidis([]);
    setShowAnswer(false);
    setFeedback({ status: 'idle', message: '건반에서 코드의 구성음을 모두 선택해 보세요.' });
  };

  const handleSelectPreset = (preset: DrillConfig) => {
    setConfig(preset);
    const nextQ = pickNextQuestion(preset);
    setQuestion(nextQ);
    setSelectedMidis([]);
    setShowAnswer(false);
    setFeedback({ status: 'idle', message: '건반에서 코드의 구성음을 모두 선택해 보세요.' });
  };

  const accuracy = sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Preset selector */}
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => {
          const active = p.label === config.label;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => handleSelectPreset(p)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Main Quiz Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              코드 보고 건반 누르기 · {config.label}
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-4xl font-black tracking-tight text-white">{symbol}</span>
              <span className="text-sm font-medium text-amber-300">{def.koreanName}</span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                {def.formula}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                연속 정답
              </div>
              <div className="text-lg font-bold text-white">{streak}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-center">
              <div className="text-xs text-slate-400">정확도</div>
              <div className="text-lg font-bold text-emerald-400">{accuracy}%</div>
            </div>
          </div>
        </div>

        {/* Feedback banner */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedback.status === 'correct'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : feedback.status === 'wrong'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                : 'border-slate-800 bg-slate-950/60 text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.status === 'correct' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {feedback.status === 'wrong' && <XCircle className="h-4 w-4 text-rose-400" />}
            <span>{feedback.message}</span>
          </div>
          <div className="text-xs text-slate-400">
            선택된 음:{' '}
            <span className="font-mono font-semibold text-slate-200">
              {selectedMidis.length > 0
                ? selectedMidis.map((m) => midiToNoteName(m, shouldPreferFlat(question.root))).join(' · ')
                : '없음'}
            </span>
          </div>
        </div>

        {/* Piano Keyboard */}
        <div className="mt-5">
          <PianoKeyboard
            startMidi={48}
            endMidi={83}
            highlightedNotes={showAnswer ? targetNotes : []}
            selectedMidis={selectedMidis}
            onKeyPress={handleToggleKey}
            showLabels={showAnswer ? 'both' : 'note'}
          />
        </div>

        {/* Action buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => pianoAudio.playChord(targetNotes.map((n) => n.midi), { arpeggioMs: 40 })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Volume2 className="h-4 w-4 text-sky-400" />
              정답 소리 듣기 (힌트)
            </button>
            <button
              type="button"
              onClick={() => setShowAnswer((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Eye className="h-4 w-4 text-amber-300" />
              {showAnswer ? '정답 숨기기' : '정답 건반 보기'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedMidis([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              선택 초기화
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCheck}
              className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
            >
              정답 확인
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              다음 문제 →
            </button>
          </div>
        </div>
      </div>

      {/* 12-Key Mastery Overview */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          5도권(Circle of Fifths) 12키 숙련도 현황
        </h3>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-12">
          {CIRCLE_OF_FIFTHS.map((k) => {
            const entries = Object.entries(masteryMap).filter(([id]) => id.startsWith(`${k}:`));
            const totalAttempts = entries.reduce((sum, [, v]) => sum + v.attempts, 0);
            const totalCorrect = entries.reduce((sum, [, v]) => sum + v.correct, 0);
            const rate = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

            return (
              <div
                key={k}
                className={`rounded-xl border p-2 text-center ${
                  rate === null
                    ? 'border-slate-800 bg-slate-950/60 text-slate-500'
                    : rate >= 80
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : rate >= 50
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                        : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                }`}
              >
                <div className="text-sm font-bold">{k}</div>
                <div className="text-[10px]">{rate !== null ? `${rate}%` : '-'}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
