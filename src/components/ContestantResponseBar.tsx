import React, { useEffect, useRef, useState } from 'react';
import { Check, Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import {
  checkWrittenAnswerMatch,
  isSpeechRecognitionSupported,
  playClickSound,
  playCorrectSound,
  playWrongSound,
  speakArabicText,
  startArabicVoiceRecognition,
  stopArabicSpeech
} from '../utils/soundEngine';

interface ContestantResponseBarProps {
  expectedAnswer: string;
  label?: string;
  placeholder?: string;
  onCorrectDetected?: () => void;
  resetKey: string;
}

export const ContestantResponseBar: React.FC<ContestantResponseBarProps> = ({
  expectedAnswer,
  label = 'إجابة المتسابق (بالكتابة أو النطق الصوتي)',
  placeholder = 'اكتب إجابتك هنا أو اضغط على زر الميكروفون للتحدث بالعربية...',
  onCorrectDetected,
  resetKey
}) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechLang, setSpeechLang] = useState<'ar-SA' | 'ar-MA'>('ar-SA');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<'idle' | 'matched' | 'review'>('idle');
  const [isSpeakingResponse, setIsSpeakingResponse] = useState(false);

  const stopRecRef = useRef<(() => void) | null>(null);
  const voiceSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    setText('');
    setEvaluation('idle');
    setVoiceError(null);
    if (stopRecRef.current) {
      stopRecRef.current();
      stopRecRef.current = null;
    }
    setIsListening(false);
  }, [resetKey]);

  const toggleVoiceInput = () => {
    playClickSound();
    if (isListening) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setIsListening(false);
      return;
    }

    setVoiceError(null);
    setIsListening(true);
    const stopFn = startArabicVoiceRecognition({
      lang: speechLang,
      onResult: (transcript) => {
        setText(transcript);
        setEvaluation('idle');
      },
      onError: (msg) => {
        setVoiceError(msg);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      }
    });

    if (!stopFn) {
      setIsListening(false);
    } else {
      stopRecRef.current = stopFn;
    }
  };

  const handleCheckWritten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const isMatch = checkWrittenAnswerMatch(text, expectedAnswer);
    if (isMatch) {
      setEvaluation('matched');
      playCorrectSound();
      onCorrectDetected?.();
    } else {
      setEvaluation('review');
      playWrongSound();
    }
  };

  const handleReadResponse = () => {
    if (!text.trim()) return;
    if (isSpeakingResponse) {
      stopArabicSpeech();
      setIsSpeakingResponse(false);
      return;
    }
    speakArabicText(text, {
      onStart: () => setIsSpeakingResponse(true),
      onEnd: () => setIsSpeakingResponse(false),
      onError: () => setIsSpeakingResponse(false)
    });
  };

  return (
    <form
      onSubmit={handleCheckWritten}
      className="rounded-lg border border-[#263B61] bg-[#0B1528]/95 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={`resp-${resetKey}`} className="text-xs font-semibold text-[#E5B84B]">
          {label}
        </label>

        {voiceSupported && (
          <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
            <span>نطق الميكروفون:</span>
            <select
              value={speechLang}
              onChange={(e) => setSpeechLang(e.target.value as 'ar-SA' | 'ar-MA')}
              aria-label="لهجة التعرف الصوتي"
              className="rounded border border-[#2C426B] bg-[#101D36] px-2 py-0.5 text-[11px] text-[#F8FAFC]"
            >
              <option value="ar-SA">العربية الفصحى</option>
              <option value="ar-MA">العربية (المغرب)</option>
            </select>
          </div>
        )}
      </div>

      <textarea
        id={`resp-${resetKey}`}
        rows={2}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setEvaluation('idle');
        }}
        placeholder={placeholder}
        className="w-full rounded-md border border-[#2C426B] bg-[#101D36] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#E5B84B] focus:outline-none"
      />

      {voiceError && <p className="text-xs text-[#F87171]">{voiceError}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isListening
                ? 'border-[#EF4444] bg-[#EF4444] text-[#FFFFFF]'
                : 'border-[#2C426B] bg-[#101D36] text-[#F8FAFC] hover:border-[#E5B84B]'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                <span>جاري الاستماع... إيقاف</span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5 text-[#E5B84B]" />
                <span>انطق بالإجابة صوتياً</span>
              </>
            )}
          </button>

          {text.trim() && (
            <button
              type="button"
              onClick={handleReadResponse}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#FFFFFF] whitespace-nowrap cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#E5B84B]" />
              <span>{isSpeakingResponse ? 'إيقاف السماع' : 'اسمع ما كتبت'}</span>
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!text.trim()}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-semibold text-[#081020] hover:bg-[#F3CA63] disabled:opacity-40 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
        >
          <Send className="h-3.5 w-3.5" />
          <span>اعتماد والتحقق من الإجابة</span>
        </button>
      </div>

      {evaluation === 'matched' && (
        <div className="flex items-center gap-2 rounded bg-[#064E3B]/70 border border-[#10B981]/50 px-3 py-2 text-xs font-semibold text-[#A7F3D0]">
          <Check className="h-4 w-4 shrink-0 text-[#34D399]" />
          <span>إجابة صحيحة متطابقة مع الجواب النموذجي! يمكنك اعتماد النقاط للفريق الآن.</span>
        </div>
      )}

      {evaluation === 'review' && (
        <div className="flex items-center gap-2 rounded bg-[#78350F]/40 border border-[#F59E0B]/40 px-3 py-2 text-xs font-medium text-[#FDE68A]">
          <X className="h-4 w-4 shrink-0 text-[#FBBF24]" />
          <span>
            تختلف الصياغة عن النص الحرفي للجواب النموذجي؛ تراجع لجنة التحكيم المعنى قبل منح النقاط.
          </span>
        </div>
      )}
    </form>
  );
};
