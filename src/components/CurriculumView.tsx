import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Play, Sparkles, Volume2 } from 'lucide-react';
import { CURRICULUM_LESSONS, type CurriculumLesson, type LessonExample } from '../data/curriculum';
import { pianoAudio } from '../lib/audio';
import { buildChord, type VoicedNote } from '../lib/harmony';
import { PianoKeyboard } from './PianoKeyboard';

interface CurriculumViewProps {
  completedLessons: string[];
  onToggleComplete: (lessonId: string) => void;
  onStartDrill: (preset: CurriculumLesson['drillPreset']) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  completedLessons,
  onToggleComplete,
  onStartDrill,
}) => {
  const [activeLessonId, setActiveLessonId] = useState<string>(CURRICULUM_LESSONS[0].id);
  const [activeExampleIdx, setActiveExampleIdx] = useState<number>(0);

  const lesson = useMemo(
    () => CURRICULUM_LESSONS.find((l) => l.id === activeLessonId) ?? CURRICULUM_LESSONS[0],
    [activeLessonId],
  );

  const activeExample: LessonExample = lesson.examples[activeExampleIdx] ?? lesson.examples[0];

  const highlightedNotes: VoicedNote[] = useMemo(() => {
    return buildChord(activeExample.root, activeExample.quality, {
      octave: 4,
      inversion: activeExample.inversion ?? 0,
      voicing: activeExample.voicing ?? 'close',
      bassNote: activeExample.bassNote,
    });
  }, [activeExample]);

  const handleSelectLesson = (id: string) => {
    setActiveLessonId(id);
    setActiveExampleIdx(0);
  };

  const handlePlayExample = (ex: LessonExample, idx: number, arpeggioMs = 30) => {
    setActiveExampleIdx(idx);
    const notes = buildChord(ex.root, ex.quality, {
      octave: 4,
      inversion: ex.inversion ?? 0,
      voicing: ex.voicing ?? 'close',
      bassNote: ex.bassNote,
    });
    pianoAudio.playChord(
      notes.map((n) => n.midi),
      { arpeggioMs, durationSec: 2.1 },
    );
  };

  const isCompleted = completedLessons.includes(lesson.id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left sidebar: roadmap */}
      <aside className="space-y-2.5 lg:col-span-4">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            커리큘럼 로드맵 ({completedLessons.length}/{CURRICULUM_LESSONS.length})
          </h2>
        </div>
        {CURRICULUM_LESSONS.map((item) => {
          const selected = item.id === lesson.id;
          const done = completedLessons.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectLesson(item.id)}
              className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                selected
                  ? 'border-amber-400/70 bg-amber-400/10 shadow-lg shadow-amber-500/5'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-amber-300/90">{item.stageTitle}</span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    {item.badge}
                  </span>
                  {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                </div>
              </div>
              <div className="mt-1 font-semibold text-slate-100">{item.title}</div>
              <div className="mt-0.5 line-clamp-1 text-xs text-slate-400">{item.subtitle}</div>
            </button>
          );
        })}
      </aside>

      {/* Main lesson detail */}
      <section className="space-y-5 lg:col-span-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                <BookOpen className="h-3.5 w-3.5" />
                {lesson.stageTitle}
              </span>
              <h2 className="mt-2 text-2xl font-bold text-white">{lesson.title}</h2>
              <p className="mt-1 text-sm text-slate-400">{lesson.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleComplete(lesson.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                isCompleted
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
                  : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-600'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? '학습 완료됨' : '완료 표시하기'}
            </button>
          </div>

          <p className="mt-4 leading-relaxed text-slate-300">{lesson.summary}</p>

          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">핵심 포인트</h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-200">
              {lesson.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Examples */}
          <div className="mt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                눌러서 소리 & 건반 확인하기
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handlePlayExample(activeExample, activeExampleIdx, 0)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                  동시 타건
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayExample(activeExample, activeExampleIdx, 95)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  <Play className="h-3.5 w-3.5 text-sky-300" />
                  아르페지오
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {lesson.examples.map((ex, idx) => {
                const active = idx === activeExampleIdx;
                return (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => handlePlayExample(ex, idx, 30)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      active
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold">{ex.label}</div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">{ex.note}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Piano display */}
          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-semibold text-amber-300">
                {activeExample.label} —{' '}
                <span className="text-slate-300">
                  {highlightedNotes.map((n) => `${n.noteName}(${n.degree})`).join(' · ')}
                </span>
              </div>
              <span className="text-slate-400">{activeExample.note}</span>
            </div>
            <PianoKeyboard
              startMidi={48}
              endMidi={83}
              highlightedNotes={highlightedNotes}
              showLabels="both"
              compact
            />
          </div>

          {/* Practice CTA */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
            <div>
              <div className="text-xs font-semibold text-sky-300">오늘의 연습 미션</div>
              <div className="mt-0.5 text-sm text-slate-100">{lesson.practiceGoal}</div>
            </div>
            <button
              type="button"
              onClick={() => onStartDrill(lesson.drillPreset)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <Sparkles className="h-4 w-4" />
              {lesson.drillPreset.label} 시작
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
