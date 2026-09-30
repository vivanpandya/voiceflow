export interface TTSRequest {
  text: string;
  language: string;
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
}

export interface TTSResponse {
  audioUrl?: string;
  audioBuffer?: Buffer;
  contentType: string;
}