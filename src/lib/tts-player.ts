const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? '')
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

let currentAudio: HTMLAudioElement | null = null;

export function stopVoiceWarning() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playVoiceWarning(text: string): Promise<void> {
  if (!text.trim() || typeof window === 'undefined') return;
  stopVoiceWarning();

  // 1. Try high-quality Edge-TTS via NestJS -> FastAPI
  try {
    const res = await fetch(`${API_BASE}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      currentAudio = audio;
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
      return;
    }
  } catch {
    // Fallback to browser Web Speech API
  }

  // 2. Graceful browser Web Speech fallback
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  }
}
