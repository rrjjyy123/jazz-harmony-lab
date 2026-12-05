import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Ear, GraduationCap, Music, Piano, Sliders, Usb, Volume2 } from 'lucide-react';
import { ChordLabView } from './components/ChordLabView';
import { CurriculumView } from './components/CurriculumView';
import { EarTrainingView } from './components/EarTrainingView';
import { ProgressionPlayerView } from './components/ProgressionPlayerView';
import { QuizDrillView, type DrillConfig } from './components/QuizDrillView';
import { pianoAudio } from './lib/audio';
import { useWebMidi } from './lib/midi';

type TabId = 'curriculum' | 'quiz' | 'ear' | 'lab' | 'progression';

const STORAGE_LESSONS_KEY = 'jazz-harmony-completed-lessons-v1';
const STORAGE_MASTERY_KEY = 'jazz-harmony-mastery-v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('curriculum');
  const [drillConfig, setDrillConfig] = useState<DrillConfig | null>(null);
  const [volume, setVolume] = useState<number>(0.75);

  const handleMidiNoteOn = useCallback((midi: number, velocity: number) => {
    pianoAudio.playNote(midi, 1.8, velocity);
  }, []);

  const midi = useWebMidi({ onNoteOn: handleMidiNoteOn });

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LESSONS_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [masteryMap, setMasteryMap] = useState<Record<string, { correct: number; attempts: number }>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MASTERY_KEY);
      return saved ? (JSON.parse(saved) as Record<string, { correct: number; attempts: number }>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_LESSONS_KEY, JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem(STORAGE_MASTERY_KEY, JSON.stringify(masteryMap));
  }, [masteryMap]);

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    pianoAudio.setVolume(v);
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );
  };

  const handleStartDrill = (preset: DrillConfig) => {
    setDrillConfig(preset);
    setActiveTab('quiz');
  };

  const handleRecordResult = (chordId: string, isCorrect: boolean) => {
    setMasteryMap((prev) => {
      const curr = prev[chordId] ?? { correct: 0, attempts: 0 };
      return {
        ...prev,
        [chordId]: {
          correct: curr.correct + (isCorrect ? 1 : 0),
          attempts: curr.attempts + 1,
        },
      };
    });
  };

  const navItems: Array<{ id: TabId; label: string; icon: typeof BookOpen }> = [
    { id: 'curriculum', label: '단계별 커리큘럼', icon: BookOpen },
    { id: 'quiz', label: '코드 퀴즈 · 드릴', icon: GraduationCap },
    { id: 'ear', label: '청음 훈련', icon: Ear },
    { id: 'lab', label: '코드 · 보이싱 사전', icon: Sliders },
    { id: 'progression', label: '가요 코드 진행', icon: Music },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/20">
              <Piano className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                재즈피아노 · 가요 반주 화성학 연구실
              </h1>
              <p className="text-xs text-slate-400">
                C키 3·4화음부터 12키 다이아토닉 · 청음 · 재즈 보이싱 · K-pop 코드 진행까지
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {midi.supported && (
              <div
                title={
                  midi.connectedDevices.length > 0
                    ? `연결됨: ${midi.connectedDevices.join(', ')}`
                    : 'USB-MIDI 피아노를 연결하면 자동 인식됩니다'
                }
                className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium sm:inline-flex ${
                  midi.connectedDevices.length > 0
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400'
                }`}
              >
                <Usb className="h-3.5 w-3.5" />
                {midi.connectedDevices.length > 0 ? `MIDI: ${midi.connectedDevices[0]}` : 'MIDI 대기'}
              </div>
            )}

            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5">
              <Volume2 className="h-4 w-4 text-amber-300" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="피아노 음량"
                className="w-20 accent-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto pb-2" aria-label="메인 탭">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/15'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'curriculum' && (
          <CurriculumView
            completedLessons={completedLessons}
            onToggleComplete={handleToggleLessonComplete}
            onStartDrill={handleStartDrill}
          />
        )}
        {activeTab === 'quiz' && (
          <QuizDrillView
            initialConfig={drillConfig}
            masteryMap={masteryMap}
            onRecordResult={handleRecordResult}
          />
        )}
        {activeTab === 'ear' && <EarTrainingView />}
        {activeTab === 'lab' && <ChordLabView />}
        {activeTab === 'progression' && <ProgressionPlayerView />}
      </main>
    </div>
  );
}
