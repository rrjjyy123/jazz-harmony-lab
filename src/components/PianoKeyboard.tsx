import React, { useEffect, useMemo } from 'react';
import { pianoAudio } from '../lib/audio';
import type { VoicedNote } from '../lib/harmony';

export interface PianoKeyboardProps {
  startMidi?: number;
  endMidi?: number;
  highlightedNotes?: VoicedNote[];
  selectedMidis?: number[];
  onKeyPress?: (midi: number) => void;
  enableComputerKeyboard?: boolean;
  showLabels?: 'note' | 'degree' | 'both';
  compact?: boolean;
}

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);
const PC_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

// Computer keyboard mapping starting from C4 (MIDI 60) -> 1.5 octaves
const KEYBOARD_MAP: Record<string, { midi: number; label: string }> = {
  a: { midi: 60, label: 'A' }, // C4
  w: { midi: 61, label: 'W' }, // C#4
  s: { midi: 62, label: 'S' }, // D4
  e: { midi: 63, label: 'E' }, // Eb4
  d: { midi: 64, label: 'D' }, // E4
  f: { midi: 65, label: 'F' }, // F4
  t: { midi: 66, label: 'T' }, // F#4
  g: { midi: 67, label: 'G' }, // G4
  y: { midi: 68, label: 'Y' }, // Ab4
  h: { midi: 69, label: 'H' }, // A4
  u: { midi: 70, label: 'U' }, // Bb4
  j: { midi: 71, label: 'J' }, // B4
  k: { midi: 72, label: 'K' }, // C5
  o: { midi: 73, label: 'O' }, // C#5
  l: { midi: 74, label: 'L' }, // D5
  p: { midi: 75, label: 'P' }, // Eb5
  ';': { midi: 76, label: ';' }, // E5
  "'": { midi: 77, label: "'" }, // F5
};

const MIDI_TO_KEY_LABEL: Record<number, string> = Object.fromEntries(
  Object.values(KEYBOARD_MAP).map((entry) => [entry.midi, entry.label]),
);

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  startMidi = 48, // C3
  endMidi = 83, // B5 (3 octaves)
  highlightedNotes = [],
  selectedMidis = [],
  onKeyPress,
  enableComputerKeyboard = true,
  showLabels = 'both',
  compact = false,
}) => {
  const highlightMap = useMemo(() => {
    const map = new Map<number, VoicedNote>();
    highlightedNotes.forEach((n) => map.set(n.midi, n));
    return map;
  }, [highlightedNotes]);

  const selectedSet = useMemo(() => new Set(selectedMidis), [selectedMidis]);

  const keys = useMemo(() => {
    const whites: number[] = [];
    const blacks: Array<{ midi: number; leftIndex: number }> = [];
    let whiteCount = 0;

    for (let midi = startMidi; midi <= endMidi; midi++) {
      const pc = midi % 12;
      if (BLACK_PCS.has(pc)) {
        blacks.push({ midi, leftIndex: whiteCount });
      } else {
        whites.push(midi);
        whiteCount++;
      }
    }
    return { whites, blacks, whiteCount };
  }, [startMidi, endMidi]);

  useEffect(() => {
    if (!enableComputerKeyboard) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const mapped = KEYBOARD_MAP[e.key.toLowerCase()];
      if (!mapped) return;
      if (mapped.midi < startMidi || mapped.midi > endMidi) return;

      pianoAudio.playNote(mapped.midi);
      onKeyPress?.(mapped.midi);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableComputerKeyboard, startMidi, endMidi, onKeyPress]);

  const triggerKey = (midi: number) => {
    pianoAudio.playNote(midi);
    onKeyPress?.(midi);
  };

  const getHighlightClasses = (note: VoicedNote | undefined, isSelected: boolean, isBlack: boolean) => {
    if (isSelected) {
      return isBlack
        ? 'bg-emerald-500 border-emerald-300 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.65)]'
        : 'bg-emerald-400 border-emerald-500 text-slate-950 shadow-[inset_0_-4px_12px_rgba(5,150,105,0.35)]';
    }
    if (!note) {
      return isBlack
        ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
        : 'bg-slate-50 border-slate-300 text-slate-500 hover:bg-amber-50';
    }
    if (note.isRoot) {
      return isBlack
        ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.7)]'
        : 'bg-amber-300 border-amber-500 text-slate-950 shadow-[inset_0_-4px_12px_rgba(217,119,6,0.35)]';
    }
    if (note.isGuideTone) {
      return isBlack
        ? 'bg-sky-400 border-sky-200 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.65)]'
        : 'bg-sky-300 border-sky-500 text-slate-950 shadow-[inset_0_-4px_12px_rgba(2,132,199,0.3)]';
    }
    return isBlack
      ? 'bg-violet-400 border-violet-200 text-slate-950 shadow-[0_0_14px_rgba(167,139,250,0.65)]'
      : 'bg-violet-200 border-violet-400 text-slate-950 shadow-[inset_0_-4px_10px_rgba(124,58,237,0.25)]';
  };

  const whiteHeight = compact ? 'h-36' : 'h-44 sm:h-48';
  const blackHeight = compact ? 'h-22' : 'h-27 sm:h-30';

  return (
    <div className="w-full select-none">
      <div className="overflow-x-auto pb-2">
        <div
          className="relative mx-auto flex rounded-xl border border-slate-700/80 bg-slate-900/90 p-1.5 shadow-2xl"
          style={{ minWidth: `${Math.max(540, keys.whiteCount * (compact ? 32 : 38))}px` }}
        >
          {/* White keys */}
          <div className="relative flex w-full">
            {keys.whites.map((midi) => {
              const note = highlightMap.get(midi);
              const isSelected = selectedSet.has(midi);
              const pc = midi % 12;
              const octave = Math.floor(midi / 12) - 1;
              const defaultName = PC_NAMES[pc];
              const keyCap = enableComputerKeyboard ? MIDI_TO_KEY_LABEL[midi] : undefined;

              return (
                <button
                  key={midi}
                  type="button"
                  onMouseDown={() => triggerKey(midi)}
                  aria-label={`Piano key ${defaultName}${octave}`}
                  className={`relative flex flex-1 flex-col items-center justify-end rounded-b-lg border transition-all duration-75 active:translate-y-0.5 ${whiteHeight} ${getHighlightClasses(
                    note,
                    isSelected,
                    false,
                  )}`}
                >
                  {note && (showLabels === 'degree' || showLabels === 'both') && (
                    <span className="mb-0.5 rounded bg-slate-950/80 px-1 py-0.5 text-[10px] font-bold leading-none text-white">
                      {note.degree}
                    </span>
                  )}
                  {(showLabels === 'note' || showLabels === 'both' || pc === 0 || note || isSelected) && (
                    <span className={`text-[11px] font-semibold ${note || isSelected ? 'text-slate-950' : 'text-slate-500'}`}>
                      {note ? note.noteName : pc === 0 ? `C${octave}` : defaultName}
                    </span>
                  )}
                  {keyCap && (
                    <span className="mb-1 mt-0.5 rounded border border-slate-400/50 bg-white/70 px-1 text-[9px] font-mono text-slate-600">
                      {keyCap}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Black keys overlay */}
            {keys.blacks.map(({ midi, leftIndex }) => {
              const note = highlightMap.get(midi);
              const isSelected = selectedSet.has(midi);
              const pc = midi % 12;
              const octave = Math.floor(midi / 12) - 1;
              const defaultName = PC_NAMES[pc];
              const keyCap = enableComputerKeyboard ? MIDI_TO_KEY_LABEL[midi] : undefined;
              const leftPercent = (leftIndex / keys.whiteCount) * 100;
              const widthPercent = (0.64 / keys.whiteCount) * 100;

              return (
                <button
                  key={midi}
                  type="button"
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    triggerKey(midi);
                  }}
                  aria-label={`Piano key ${defaultName}${octave}`}
                  style={{
                    left: `calc(${leftPercent}% - ${widthPercent / 2}%)`,
                    width: `${widthPercent}%`,
                  }}
                  className={`absolute top-0 z-10 flex flex-col items-center justify-end rounded-b-md border pb-1.5 transition-all duration-75 active:translate-y-0.5 ${blackHeight} ${getHighlightClasses(
                    note,
                    isSelected,
                    true,
                  )}`}
                >
                  {note && (showLabels === 'degree' || showLabels === 'both') && (
                    <span className="mb-0.5 rounded bg-slate-950/85 px-1 py-0.5 text-[9px] font-bold leading-none text-white">
                      {note.degree}
                    </span>
                  )}
                  {(note || isSelected) && (
                    <span className="text-[10px] font-bold leading-tight text-slate-950">
                      {note ? note.noteName : defaultName}
                    </span>
                  )}
                  {keyCap && !note && !isSelected && (
                    <span className="text-[9px] font-mono text-slate-400">{keyCap}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            근음 (Root)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            가이드톤 (3음 · 7음)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
            5음 · 텐션
          </span>
          {selectedMidis.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              내가 누른 음
            </span>
          )}
        </div>
        {enableComputerKeyboard && (
          <span className="text-[11px] text-slate-500">
            키보드 <kbd className="rounded bg-slate-800 px-1 py-0.5 font-mono text-slate-300">A~K</kbd> (흰건반),{' '}
            <kbd className="rounded bg-slate-800 px-1 py-0.5 font-mono text-slate-300">W E T Y U</kbd> (검은건반)
          </span>
        )}
      </div>
    </div>
  );
};
