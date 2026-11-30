// Clean Web Audio API Synthesizer + Arabic Speech Synthesis & Recognition Utilities

let sharedAudioCtx: AudioContext | null = null;
let globalMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (globalMuted) return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function setSoundMuted(muted: boolean) {
  globalMuted = muted;
  if (muted) {
    stopArabicSpeech();
  }
}

export function isSoundMuted(): boolean {
  return globalMuted;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainValue = 0.14,
  delaySec = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.02);
}

export function playClickSound() {
  playTone(620, 0.055, 'triangle', 0.07, 0);
}

export function playPointAwardSound() {
  playTone(587.33, 0.12, 'triangle', 0.12, 0);
  playTone(880, 0.2, 'triangle', 0.14, 0.08);
}

export function playCorrectSound() {
  playTone(523.25, 0.14, 'triangle', 0.14, 0); // C5
  playTone(659.25, 0.14, 'triangle', 0.14, 0.09); // E5
  playTone(783.99, 0.18, 'triangle', 0.15, 0.18); // G5
  playTone(1046.5, 0.34, 'sine', 0.16, 0.27); // C6
}

export function playWrongSound() {
  playTone(260, 0.18, 'sawtooth', 0.07, 0);
  playTone(195, 0.28, 'sawtooth', 0.07, 0.14);
}

export function playTimerTickSound() {
  playTone(920, 0.04, 'sine', 0.08, 0);
}

export function playTimerEndSound() {
  playTone(440, 0.22, 'triangle', 0.16, 0);
  playTone(349.23, 0.45, 'triangle', 0.16, 0.2);
}

export function playFanfareSound() {
  playTone(523.25, 0.15, 'triangle', 0.14, 0);
  playTone(659.25, 0.15, 'triangle', 0.14, 0.12);
  playTone(783.99, 0.15, 'triangle', 0.14, 0.24);
  playTone(1046.5, 0.45, 'triangle', 0.18, 0.36);
}

export function playBuzzerSound() {
  playTone(660, 0.08, 'square', 0.08, 0);
  playTone(880, 0.16, 'triangle', 0.15, 0.05);
}

export function playLockInSound() {
  playTone(220, 0.25, 'triangle', 0.14, 0);
  playTone(329.63, 0.28, 'sine', 0.12, 0.06);
  playTone(440, 0.35, 'sine', 0.1, 0.12);
}

export function playLifelineSound() {
  playTone(587.33, 0.1, 'sine', 0.1, 0);
  playTone(739.99, 0.1, 'sine', 0.1, 0.07);
  playTone(880, 0.12, 'sine', 0.12, 0.14);
  playTone(1174.66, 0.24, 'sine', 0.14, 0.21);
}

export function playShowIntroSting() {
  playTone(293.66, 0.2, 'triangle', 0.12, 0);
  playTone(440, 0.2, 'triangle', 0.12, 0.1);
  playTone(587.33, 0.25, 'triangle', 0.14, 0.2);
  playTone(880, 0.45, 'sine', 0.16, 0.32);
}

// Arabic Text-to-Speech (TTS)
export function stopArabicSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakArabicText(
  text: string,
  callbacks?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onError?.();
    return false;
  }

  if (globalMuted) {
    callbacks?.onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();

  const cleanText = text.replace(/[«»""()]/g, ' ').replace(/\s+/g, ' ').trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'ar-SA';
  utterance.rate = callbacks?.rate ?? 0.95;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const arabicVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ?? null;
  if (arabicVoice) {
    utterance.voice = arabicVoice;
    utterance.lang = arabicVoice.lang;
  }

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onError?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

// Normalize Arabic string for lenient answer matching (strips tashkeel & normalizes hamza/alif)
export function normalizeArabicForMatch(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[.,،؛:!؟«»"'()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function checkWrittenAnswerMatch(userInput: string, expectedAnswer: string): boolean {
  const normUser = normalizeArabicForMatch(userInput);
  const normExp = normalizeArabicForMatch(expectedAnswer);
  if (!normUser || normUser.length < 2) return false;
  if (normExp.includes(normUser) || normUser.includes(normExp)) return true;

  // Word-overlap fallback (>= 60% of significant words)
  const expWords = normExp.split(' ').filter((w) => w.length >= 2);
  const userWords = new Set(normUser.split(' ').filter((w) => w.length >= 2));
  if (expWords.length === 0) return false;
  let hits = 0;
  for (const w of expWords) {
    if (userWords.has(w)) hits++;
  }
  return hits / expWords.length >= 0.6;
}

// Speech-to-Text (Arabic Voice Recognition)
interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
      isFinal: boolean;
    };
    length: number;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startArabicVoiceRecognition(options: {
  lang?: 'ar-SA' | 'ar-MA';
  onResult: (transcript: string, isFinal: boolean) => void;
  onError?: (reason: string) => void;
  onEnd?: () => void;
}): (() => void) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    options.onError?.('المتصفح الحالي لا يدعم التعرف الصوتي؛ يمكنك كتابة الإجابة مباشرة.');
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = options.lang ?? 'ar-SA';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let fullText = '';
      let lastFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        fullText += event.results[i][0].transcript + ' ';
        lastFinal = event.results[i].isFinal;
      }
      options.onResult(fullText.trim(), lastFinal);
    };

    recognition.onerror = (ev) => {
      if (ev.error === 'not-allowed') {
        options.onError?.('يرجى السماح بالوصول إلى الميكروفون من إعدادات المتصفح.');
      } else if (ev.error === 'no-speech') {
        options.onError?.('لم يُسمع صوت واضح؛ حاول التحدث بالقرب من الميكروفون.');
      } else {
        options.onError?.('تعذّر التقاط الصوت، يمكنك استخدام الكتابة اليدوية.');
      }
    };

    recognition.onend = () => {
      options.onEnd?.();
    };

    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    };
  } catch {
    options.onError?.('تعذّر تشغيل الميكروفون.');
    return null;
  }
}
