'use client';
import { useEffect, useRef, useState } from 'react';

export const VOICES = [['en-IN', 'EN'], ['hi-IN', 'हि'], ['ta-IN', 'த']] as const;

/** Browser speech in and out. Each control shows only where the browser has it. */
export function useVoice(onHeard: (text: string) => void) {
  const [can, setCan] = useState({ listen: false, speak: false });
  const [listening, setListening] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [problem, setProblem] = useState('');
  const [lang, choose] = useState('en-IN');
  const setLang = (l: string) => { localStorage.setItem('voice', l); choose(l); };
  const rec = useRef<any>(null);
  const heard = useRef(onHeard);
  heard.current = onHeard;

  useEffect(() => {
    const w = window as any;
    setCan({ listen: !!(w.SpeechRecognition ?? w.webkitSpeechRecognition), speak: 'speechSynthesis' in w });
    setSpeaker(localStorage.getItem('speaker') === 'on');
    choose(localStorage.getItem('voice') ?? 'en-IN');
    w.speechSynthesis?.getVoices(); // voices load lazily
    return () => { rec.current?.abort(); w.speechSynthesis?.cancel(); };
  }, []);

  const listen = () => {
    if (listening) return rec.current?.stop();
    const w = window as any;
    window.speechSynthesis?.cancel(); // do not transcribe our own voice
    const r = new (w.SpeechRecognition ?? w.webkitSpeechRecognition)();
    r.lang = lang;
    r.onresult = (e: any) => heard.current(e.results[0][0].transcript);
    r.onerror = (e: any) => setProblem(e.error === 'not-allowed' ? 'Microphone access is blocked. Allow it in your browser settings.' : e.error === 'no-speech' ? 'I did not hear anything. Tap the mic and try again.' : e.error === 'aborted' ? '' : 'Voice input failed. You can type instead.');
    r.onend = () => setListening(false);
    rec.current = r;
    setProblem('');
    setListening(true);
    r.start();
  };

  const say = (text: string) => {
    if (!speaker || !can.speak) return;
    const u = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ''));
    u.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : /[\u0B80-\u0BFF]/.test(text) ? 'ta-IN' : 'en-IN';
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-') === u.lang);
    if (voice) u.voice = voice;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };

  const toggleSpeaker = () => {
    localStorage.setItem('speaker', speaker ? 'off' : 'on');
    if (speaker) speechSynthesis.cancel();
    setSpeaker(!speaker);
  };

  return { can, listening, listen, lang, setLang, speaker, toggleSpeaker, say, problem };
}
