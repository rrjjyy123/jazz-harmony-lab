import { describe, expect, it } from 'vitest';
import {
  buildChord,
  CIRCLE_OF_FIFTHS,
  getChordSymbol,
  getDiatonicChords,
  matchesChord,
  noteNameToPitchClass,
  parseChordSymbol,
  PROGRESSIONS,
  transposeNote,
  transposeProgression,
  voiceLeadChord,
} from './harmony';

describe('harmony engine', () => {
  it('builds C major and C minor triads accurately', () => {
    const cMaj = buildChord('C', 'maj');
    expect(cMaj.map((n) => n.midi)).toEqual([60, 64, 67]);
    expect(cMaj.map((n) => n.degree)).toEqual(['R', '3', '5']);

    const cMin = buildChord('C', 'min');
    expect(cMin.map((n) => n.midi)).toEqual([60, 63, 67]);
    expect(cMin.map((n) => n.noteName)).toEqual(['C', 'Eb', 'G']);
  });

  it('builds C 7th chords (Maj7, m7, 7, m7b5, dim7) with guide tones marked', () => {
    const cMaj7 = buildChord('C', 'maj7');
    expect(cMaj7.map((n) => n.midi)).toEqual([60, 64, 67, 71]);
    expect(cMaj7.filter((n) => n.isGuideTone).map((n) => n.degree)).toEqual(['3', '7']);

    const c7 = buildChord('C', '7');
    expect(c7.map((n) => n.midi)).toEqual([60, 64, 67, 70]);

    const cm7b5 = buildChord('C', 'm7b5');
    expect(cm7b5.map((n) => n.midi)).toEqual([60, 63, 66, 70]);

    const cdim7 = buildChord('C', 'dim7');
    expect(cdim7.map((n) => n.midi)).toEqual([60, 63, 66, 69]);
  });

  it('handles chord inversions correctly', () => {
    const inv1 = buildChord('C', 'maj', { inversion: 1 });
    expect(inv1.map((n) => n.midi)).toEqual([64, 67, 72]);

    const inv2 = buildChord('C', 'maj', { inversion: 2 });
    expect(inv2.map((n) => n.midi)).toEqual([67, 72, 76]);
  });

  it('supports shell, rootlessA, rootlessB, and drop2 voicings', () => {
    const shell = buildChord('C', 'maj7', { voicing: 'shell' });
    expect(shell.map((n) => n.degree)).toEqual(['R', '3', '7']);

    const rootlessA = buildChord('D', 'm9', { voicing: 'rootlessA' });
    expect(rootlessA.some((n) => n.isRoot)).toBe(false);
    expect(rootlessA.map((n) => n.degree)).toEqual(['b3', '5', 'b7', '9']);

    const rootlessB = buildChord('G', '13', { voicing: 'rootlessB' });
    expect(rootlessB.some((n) => n.isRoot)).toBe(false);
    expect(rootlessB[0].degree).toBe('b7');

    const drop2 = buildChord('C', 'maj7', { voicing: 'drop2' });
    expect(drop2.map((n) => n.midi)).toEqual([55, 60, 64, 71]);
  });

  it('generates accurate 12-key diatonic chords with proper flat/sharp spelling', () => {
    expect(CIRCLE_OF_FIFTHS).toHaveLength(12);

    const cDiatonic = getDiatonicChords('C', 'seventh');
    expect(cDiatonic.map((d) => d.symbol)).toEqual([
      'CMaj7',
      'Dm7',
      'Em7',
      'FMaj7',
      'G7',
      'Am7',
      'Bm7(b5)',
    ]);

    const fDiatonic = getDiatonicChords('F', 'seventh');
    expect(fDiatonic[3].root).toBe('Bb');
    expect(fDiatonic[3].symbol).toBe('BbMaj7');

    const gDiatonic = getDiatonicChords('G', 'triad');
    expect(gDiatonic[6].root).toBe('F#');
  });

  it('matches played MIDI notes with octave doubling and inversion checks', () => {
    // Exact CMaj7
    expect(matchesChord([60, 64, 67, 71], 'C', 'maj7').isMatch).toBe(true);
    // Octave doubled C + E + G + B
    expect(matchesChord([48, 60, 64, 67, 71], 'C', 'maj7').isMatch).toBe(true);
    // Missing 7th
    const missing = matchesChord([60, 64, 67], 'C', 'maj7');
    expect(missing.isMatch).toBe(false);
    expect(missing.missingDegrees).toEqual(['7']);
    // Wrong note (Bb instead of B)
    const wrong = matchesChord([60, 64, 67, 70], 'C', 'maj7');
    expect(wrong.isMatch).toBe(false);
    expect(wrong.extraPitchClasses).toEqual([noteNameToPitchClass('Bb')]);
    // Exact inversion check (1st inversion of C major has E in bass)
    expect(matchesChord([64, 67, 72], 'C', 'maj', { requireExactInversion: 1 }).isMatch).toBe(true);
    expect(matchesChord([60, 64, 67], 'C', 'maj', { requireExactInversion: 1 }).isMatch).toBe(false);
  });

  it('transposes K-pop and Jazz progressions accurately', () => {
    expect(PROGRESSIONS.length).toBeGreaterThanOrEqual(6);

    const c4536251 = transposeProgression('4536251', 'C');
    expect(c4536251.map((s) => s.symbol)).toEqual([
      'FMaj7',
      'G7',
      'Em7',
      'Am7',
      'Dm7',
      'G9',
      'CMaj7',
    ]);

    const gCanon = transposeProgression('canon', 'G');
    expect(gCanon[0].symbol).toBe('G');
    expect(gCanon[1].symbol).toBe('D/F#');
    expect(getChordSymbol('G', 'maj', 'B')).toBe('G/B');
  });

  it('voice-leads chord transitions smoothly without big jumps', () => {
    const cMaj = buildChord('C', 'maj', { octave: 4 });
    const fVoiced = voiceLeadChord(
      cMaj.map((n) => n.midi),
      'F',
      'maj',
      'close',
    );
    const avgC = cMaj.reduce((s, n) => s + n.midi, 0) / cMaj.length;
    const avgF = fVoiced.reduce((s, n) => s + n.midi, 0) / fVoiced.length;
    expect(Math.abs(avgF - avgC)).toBeLessThanOrEqual(2.5);
  });

  it('parses custom chord symbols including slash chords and tensions', () => {
    expect(parseChordSymbol('CMaj7')).toEqual({ root: 'C', quality: 'maj7', bassNote: undefined });
    expect(parseChordSymbol('G/B')).toEqual({ root: 'G', quality: 'maj', bassNote: 'B' });
    expect(parseChordSymbol('F#m7b5')).toEqual({ root: 'F#', quality: 'm7b5', bassNote: undefined });
    expect(parseChordSymbol('Dm9')).toEqual({ root: 'D', quality: 'm9', bassNote: undefined });
    expect(parseChordSymbol('Bb13')).toEqual({ root: 'Bb', quality: '13', bassNote: undefined });
    expect(parseChordSymbol('invalid-xyz')).toBeNull();
  });

  it('transposes notes accurately with sharp/flat preference', () => {
    expect(transposeNote('C', 7, false)).toBe('G');
    expect(transposeNote('C', 5, true)).toBe('F');
    expect(transposeNote('E', 5, true)).toBe('A');
    expect(transposeNote('F', 5, true)).toBe('Bb');
    expect(transposeNote('B', 7, false)).toBe('F#');
  });
});
