// Describes one recognized speech alternative inside a SpeechRecognitionResult
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

// Describes one speech recognition result segment (final or interim)
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternative;
}

// Describes the list of results returned on a speech recognition event
interface SpeechRecognitionResultList {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResult;
}

// Describes the event fired when the browser recognizes spoken words
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

// Describes the event fired when speech recognition fails (e.g. mic denied)
interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

// Describes the browser SpeechRecognition instance methods and callbacks we use
interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

// Describes the constructor for creating a SpeechRecognition instance
interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

// Extends Window so TypeScript knows about standard and WebKit-prefixed SpeechRecognition
interface Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}
