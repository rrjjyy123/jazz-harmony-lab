import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Repeat, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { pianoAudio, type CompingPattern } from '../lib/audio';
import {
  buildChord,
  CIRCLE_OF_FIFTHS,
  getChordSymbol,
  parseChordSymbol,
  PROGRESSIONS,
  transposeProgression,
  voiceLeadChord,
  type NoteName,
  type VoicedNote,
  type VoicingType,
} from '../lib/harmony';
import { PianoKeyboard } from './PianoKeyboard';

const PATTERN_OPTIONS: Array<{ id: CompingPattern; label: string }> = [
  { id: 'block', label: '블록 코드' },
  { id: 'ballad', label: '발라드 아르페지오' },
  { id: 'bossa', label: '보사노바' },
  { id: 'swing', label: '재즈 스윙' },
];

interface PlayableStep {
  roman: string;
  symbol: string;
  beats: number;
  tip: string;
  notes: VoicedNote[];
}

export const ProgressionPlayerView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(PROGRESSIONS[0].id);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customInput, setCustomInput] = useState<string>('CMaj7 - G/B - Am7 - Em7 - FMaj7 - C/E - Dm7 - G9');
  const [keyCenter, setKeyCenter] = useState<NoteName>('C');
  const [voicing, setVoicing] = useState<VoicingType>('close');
  const [pattern, setPattern] = useState<CompingPattern>('ballad');
  const [smartVoiceLeading, setSmartVoiceLeading] = useState<boolean>(true);
  const [metronome, setMetronome] = useState<boolean>(false);
  const [bpm, setBpm] = useState<number>(PROGRESSIONS[0].bpm);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const timerRef = useRef<number | null>(null);

  const preset = useMemo(
    () => PROGRESSIONS.find((p) => p.id === selectedId) ?? PROGRESSIONS[0],
    [selectedId],
  );

  const customParseResult = useMemo(() => {
    const tokens = customInput
      .split(/[-|,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const parsed: PlayableStep[] = [];
    const invalid: string[] = [];
    let prevMidis: number[] | null = null;

    tokens.forEach((tok, idx) => {
      const p = parseChordSymbol(tok);
      if (!p) {
        invalid.push(tok);
        return;
      }
      const notes =
        smartVoiceLeading && prevMidis
          ? voiceLeadChord(prevMidis, p.root, p.quality, voicing, p.bassNote)
          : buildChord(p.root, p.quality, { octave: 4, voicing, bassNote: p.bassNote });
      prevMidis = notes.filter((n) => n.degree !== 'Bass').map((n) => n.midi);
      parsed.push({
        roman: `#${idx + 1}`,
        symbol: getChordSymbol(p.root, p.quality, p.bassNote),
        beats: 4,
        tip: '내가 직접 입력한 커스텀 코드 진행입니다.',
        notes,
      });
    });

    return { parsed, invalid };
  }, [customInput, voicing, smartVoiceLeading]);

  const steps: PlayableStep[] = useMemo(() => {
    if (isCustomMode && customParseResult.parsed.length > 0) {
      return customParseResult.parsed;
    }
    return transposeProgression(preset.id, keyCenter, voicing, smartVoiceLeading).map((item) => ({
      roman: item.step.roman,
      symbol: item.symbol,
      beats: item.step.beats,
      tip: item.step.tip,
      notes: item.notes,
    }));
  }, [isCustomMode, customParseResult.parsed, preset.id, keyCenter, voicing, smartVoiceLeading]);

  const safeIndex = activeIndex < steps.length ? activeIndex : 0;
  const currentStep = steps[safeIndex] ?? steps[0];

  const stopPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pianoAudio.stopAll();
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      pianoAudio.stopAll();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const item = steps[safeIndex];
    if (!item) return;

    const msPerBeat = (60 / bpm) * 1000;
    const stepDurationMs = msPerBeat * item.beats;

    pianoAudio.playCompingStep(
      item.notes.map((n) => n.midi),
      { pattern, bpm, beats: item.beats, metronome },
    );

    timerRef.current = window.setTimeout(() => {
      const next = safeIndex + 1;
      if (next < steps.length) {
        setActiveIndex(next);
      } else if (isLooping) {
        setActiveIndex(0);
      } else {
        setIsPlaying(false);
        setActiveIndex(0);
      }
    }, stepDurationMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, safeIndex, steps, bpm, isLooping, pattern, metronome]);

  const handleSelectPreset = (id: string) => {
    stopPlayback();
    setIsCustomMode(false);
    setSelectedId(id);
    setActiveIndex(0);
    const found = PROGRESSIONS.find((p) => p.id === id);
    if (found) setBpm(found.bpm);
  };

  const handleStepClick = (idx: number) => {
    setActiveIndex(idx);
    const item = steps[idx];
    if (item) {
      pianoAudio.playChord(
        item.notes.map((n) => n.midi),
        { arpeggioMs: 28, durationSec: 1.9 },
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Progression selector cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PROGRESSIONS.map((p) => {
          const active = !isCustomMode && p.id === preset.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPreset(p.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-amber-400 bg-amber-400/12 shadow-lg shadow-amber-500/5'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  {p.genre}
                </span>
                <span className="font-mono text-[11px] text-slate-400">{p.bpm} BPM</span>
              </div>
              <div className="mt-2 font-bold text-white">{p.koreanName}</div>
              <div className="mt-1 line-clamp-2 text-xs text-slate-400">{p.description}</div>
            </button>
          );
        })}
      </div>

      {/* Custom Progression Builder */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
            <Wand2 className="h-4 w-4" />
            나만의 가요 코드 진행 직접 입력 (하이픈 `-` 또는 쉼표 `,`로 구분)
          </div>
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              setIsCustomMode((v) => !v);
              setActiveIndex(0);
            }}
            className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
              isCustomMode
                ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isCustomMode ? '커스텀 진행 사용 중' : '커스텀 진행 적용하기'}
          </button>
        </div>
        <input
          type="text"
          value={customInput}
          onChange={(e) => {
            setCustomInput(e.target.value);
            if (!isCustomMode) setIsCustomMode(true);
            setActiveIndex(0);
          }}
          placeholder="예: CMaj7 - G/B - Am7 - Fm7 - CMaj9"
          className="mt-2.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
        />
        {isCustomMode && customParseResult.invalid.length > 0 && (
          <p className="mt-1.5 text-xs text-rose-300">
            인식하지 못한 코드: {customParseResult.invalid.join(', ')} (예: CMaj7, Dm7, G/B, F#m7b5 형식으로 입력해 보세요)
          </p>
        )}
      </div>

      {/* Main Player */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              {isCustomMode ? '커스텀 코드 진행' : `${preset.genre} · ${keyCenter} Key`}
            </div>
            <h2 className="mt-0.5 text-2xl font-bold text-white">
              {isCustomMode ? '내가 입력한 코드 진행' : preset.koreanName}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {isCustomMode
                ? '원하는 가요 악보의 코드를 입력하면 반주 리듬과 자동 보이스리딩으로 바로 들어볼 수 있습니다.'
                : preset.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (isPlaying ? stopPlayback() : setIsPlaying(true))}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                isPlaying
                  ? 'bg-rose-500 text-white hover:bg-rose-400'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? '정지' : '진행 재생'}
            </button>
            <button
              type="button"
              onClick={() => setIsLooping((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                isLooping
                  ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                  : 'border-slate-700 bg-slate-800 text-slate-400'
              }`}
            >
              <Repeat className="h-4 w-4" />
              반복
            </button>
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                setActiveIndex(0);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              처음으로
            </button>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 md:grid-cols-12">
          {!isCustomMode && (
            <div className="md:col-span-5">
              <div className="mb-1.5 text-[11px] font-semibold uppercase text-slate-400">조성(Key) 전조</div>
              <div className="flex flex-wrap gap-1">
                {CIRCLE_OF_FIFTHS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKeyCenter(k)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                      keyCenter === k
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={isCustomMode ? 'md:col-span-5' : 'md:col-span-4'}>
            <div className="mb-1.5 text-[11px] font-semibold uppercase text-slate-400">반주 리듬 (컴핑 패턴)</div>
            <div className="flex flex-wrap gap-1.5">
              {PATTERN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPattern(opt.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    pattern === opt.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className={isCustomMode ? 'md:col-span-4' : 'md:col-span-3'}>
            <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-slate-400">
              <span>템포 (BPM)</span>
              <span className="font-mono text-amber-300">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min={50}
              max={140}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-12">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">보이싱:</span>
              <select
                value={voicing}
                onChange={(e) => setVoicing(e.target.value as VoicingType)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-100"
              >
                <option value="close">기본 밀집 화음 (Close)</option>
                <option value="shell">쉘 보이싱 (Shell)</option>
                <option value="rootlessA">루트리스 A형 (3-5-7-9)</option>
                <option value="rootlessB">루트리스 B형 (7-9-3-5)</option>
                <option value="drop2">Drop 2 보이싱</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSmartVoiceLeading((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                smartVoiceLeading
                  ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              자동 보이스리딩 {smartVoiceLeading ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => setMetronome((v) => !v)}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                metronome
                  ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              메트로놈 {metronome ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Chord progression timeline */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {steps.map((item, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={`${item.roman}-${idx}`}
                type="button"
                onClick={() => handleStepClick(idx)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'scale-[1.02] border-amber-400 bg-amber-400/20 shadow-lg shadow-amber-400/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-400">{item.roman}</span>
                  <span className="text-slate-500">{item.beats}박</span>
                </div>
                <div className={`mt-1 text-lg font-black ${active ? 'text-amber-200' : 'text-white'}`}>
                  {item.symbol}
                </div>
                <div className="mt-1 truncate text-[10px] text-slate-400">
                  {item.notes.map((n) => n.noteName).join(' ')}
                </div>
              </button>
            );
          })}
        </div>

        {/* Current step tip */}
        {currentStep && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm">
            <span className="font-bold text-amber-300">
              현재 마디: {currentStep.symbol} ({currentStep.roman})
            </span>
            <span className="mx-2 text-slate-600">|</span>
            <span className="text-slate-300">{currentStep.tip}</span>
          </div>
        )}

        {/* Live Piano Keyboard */}
        <div className="mt-4">
          <PianoKeyboard
            startMidi={48}
            endMidi={83}
            highlightedNotes={currentStep ? currentStep.notes : []}
            showLabels="both"
          />
        </div>
      </div>
    </div>
  );
};
