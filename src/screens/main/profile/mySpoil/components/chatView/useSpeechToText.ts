import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import toast from "react-hot-toast";

// The Web Speech API isn't in TypeScript's DOM typings yet; this is the slice
// of it we use. Chrome, Edge and Safari have it (under a `webkit` prefix in
// some of them); Firefox doesn't.
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  readonly length: number;
  [index: number]: RecognitionAlternative;
}
interface RecognitionResultEvent {
  results: { readonly length: number; [index: number]: RecognitionResult };
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionConstructor = new () => Recognition;
type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};

const getRecognitionConstructor = () =>
  typeof window === "undefined"
    ? undefined
    : ((window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition);

// Support never changes while the page is open, but reading it on the server
// would differ from the browser, so it goes through useSyncExternalStore.
const subscribeToNothing = () => () => {};

/** `base` followed by what was `spoken`, with one space between them. */
const joinSpeech = (base: string, spoken: string) => {
  const said = spoken.trim();
  if (!said) return base;
  return base && !/\s$/.test(base) ? `${base} ${said}` : `${base}${said}`;
};

const ERROR_MESSAGES: Record<string, string> = {
  "not-allowed": "Allow microphone access in your browser to use voice typing.",
  "service-not-allowed": "Allow microphone access in your browser to use voice typing.",
  "audio-capture": "No microphone was found. Plug one in and try again.",
  network: "Voice typing needs an internet connection.",
  "language-not-supported": "Voice typing doesn't support your language yet.",
  "no-speech": "Didn't catch that. Tap the voice typing button and try again.",
};

interface Options {
  /** The text already in the box when dictation starts. */
  getText: () => string;
  /** Called with the whole text — what was there plus what's been said so far. */
  onText: (text: string) => void;
}

/**
 * Speech-to-text for the message box ("transcribe"): words appear in the box as
 * they're spoken, so they can be fixed before sending.
 */
export default function useSpeechToText({ getText, onText }: Options) {
  const isSupported = useSyncExternalStore(
    subscribeToNothing,
    () => Boolean(getRecognitionConstructor()),
    () => false,
  );
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef<Recognition | null>(null);
  const baseTextRef = useRef("");
  // Latest callbacks, so the recognition session keeps working across re-renders.
  const getTextRef = useRef(getText);
  const onTextRef = useRef(onText);
  useEffect(() => {
    getTextRef.current = getText;
    onTextRef.current = onText;
  }, [getText, onText]);

  /**
   * Stops listening. By default the words still being processed are kept;
   * `discard` drops them, for when the box was just typed in, sent or cleared.
   */
  const stop = useCallback((discard = false) => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (discard) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognitionRef.current = null;
      setIsListening(false);
      recognition.abort();
    } else {
      recognition.stop();
    }
  }, []);

  const start = useCallback(() => {
    if (recognitionRef.current) return;
    const RecognitionClass = getRecognitionConstructor();
    if (!RecognitionClass) {
      toast.error("Voice typing isn't supported in this browser. Try Chrome, Edge or Safari.");
      return;
    }

    const recognition = new RecognitionClass();
    recognition.lang = navigator.language || "en-US";
    // Android Chrome repeats earlier words in continuous mode, so there it
    // listens for one phrase at a time and the button is tapped again for more.
    recognition.continuous = !/android/i.test(navigator.userAgent);
    recognition.interimResults = true;

    baseTextRef.current = getTextRef.current();
    recognition.onresult = (event) => {
      let spoken = "";
      for (let i = 0; i < event.results.length; i += 1) spoken += event.results[i][0].transcript;
      onTextRef.current(joinSpeech(baseTextRef.current, spoken));
    };
    recognition.onerror = (event) => {
      // "aborted" is just us stopping.
      const message = ERROR_MESSAGES[event.error];
      if (message) toast.error(message);
      else if (event.error !== "aborted") toast.error("Voice typing stopped. Try again.");
    };
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      toast.error("Couldn't start voice typing. Try again.");
      return;
    }
    recognitionRef.current = recognition;
    setIsListening(true);
  }, []);

  const toggle = useCallback(() => {
    if (recognitionRef.current) stop();
    else start();
  }, [start, stop]);

  // Never leave the microphone on after leaving the chat or the tab.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") stop();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      stop(true);
    };
  }, [stop]);

  return { isSupported, isListening, toggle, stop };
}
