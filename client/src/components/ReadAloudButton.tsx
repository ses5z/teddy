import { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

/** A voice that runs on this device. Network voices would send the answer to a third party. */
function useLocalVoice(language: string): SpeechSynthesisVoice | null {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const pick = () =>
      setVoice(synth.getVoices().find((item) => item.localService && item.lang.toLowerCase().startsWith(language)) ?? null);
    pick();
    // Some browsers load the voice list late.
    synth.addEventListener?.('voiceschanged', pick);
    return () => synth.removeEventListener?.('voiceschanged', pick);
  }, [language]);
  return voice;
}

export function ReadAloudButton({ text }: { text: string }) {
  const { t, settings } = useSettings();
  const voice = useLocalVoice(settings.language);
  const [speaking, setSpeaking] = useState(false);
  const active = useRef(false);

  // Leaving the screen stops the voice.
  useEffect(
    () => () => {
      if (active.current) window.speechSynthesis?.cancel();
    },
    [],
  );

  if (!voice) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking) return setSpeaking(false);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onend = utterance.onerror = () => {
      active.current = false;
      setSpeaking(false);
    };
    active.current = true;
    setSpeaking(true);
    synth.speak(utterance);
  };

  const Icon = speaking ? Square : Volume2;
  return (
    <button
      type="button"
      aria-label={t(speaking ? 'speech.stop' : 'speech.read')}
      onClick={toggle}
      className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded text-muted"
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
