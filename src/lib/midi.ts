import { useEffect, useState } from 'react';

export interface MidiStatus {
  supported: boolean;
  connectedDevices: string[];
  activeNotes: number[];
  error: string | null;
}

interface UseWebMidiOptions {
  onNoteOn?: (midi: number, velocity: number) => void;
  onNoteOff?: (midi: number) => void;
}

export function useWebMidi(options?: UseWebMidiOptions): MidiStatus {
  const [supported] = useState<boolean>(
    () => typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function',
  );
  const [connectedDevices, setConnectedDevices] = useState<string[]>([]);
  const [activeNotes, setActiveNotes] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supported) return;

    let midiAccess: MIDIAccess | null = null;
    let disposed = false;

    const handleMessage = (event: MIDIMessageEvent) => {
      const data = event.data;
      if (!data || data.length < 2) return;
      const status = data[0] & 0xf0;
      const note = data[1];
      const velocity = data.length > 2 ? data[2] : 0;

      if (status === 0x90 && velocity > 0) {
        setActiveNotes((prev) => (prev.includes(note) ? prev : [...prev, note].sort((a, b) => a - b)));
        options?.onNoteOn?.(note, velocity / 127);
      } else if (status === 0x80 || (status === 0x90 && velocity === 0)) {
        setActiveNotes((prev) => prev.filter((n) => n !== note));
        options?.onNoteOff?.(note);
      }
    };

    const syncInputs = (access: MIDIAccess) => {
      const names: string[] = [];
      access.inputs.forEach((input) => {
        if (input.state === 'connected') {
          names.push(input.name || 'MIDI Keyboard');
          input.onmidimessage = handleMessage;
        }
      });
      if (!disposed) {
        setConnectedDevices(names);
      }
    };

    navigator
      .requestMIDIAccess()
      .then((access) => {
        if (disposed) return;
        midiAccess = access;
        syncInputs(access);
        access.onstatechange = () => syncInputs(access);
      })
      .catch(() => {
        if (!disposed) {
          setError('MIDI 권한을 확인할 수 없습니다.');
        }
      });

    return () => {
      disposed = true;
      if (midiAccess) {
        midiAccess.inputs.forEach((input) => {
          input.onmidimessage = null;
        });
        midiAccess.onstatechange = null;
      }
    };
  }, [supported, options?.onNoteOn, options?.onNoteOff]);

  return { supported, connectedDevices, activeNotes, error };
}
