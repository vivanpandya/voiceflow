export interface SpeechSettings {
  rate: number;
  pitch: number;
  volume: number;
}

export interface GenerateSpeechRequest {
  adultConfirmed: boolean;
  text: string;
  language: string;
  voiceId: string;
  settings: SpeechSettings;
}

export interface GenerateSpeechResponse {
  audioUrl: string;
  fileName: string;
}
