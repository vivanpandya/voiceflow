export interface Voice {
  id: string;
  name: string;
  language: string;
  gender?: string;
  controls: { rate: boolean; pitch: boolean; volume: boolean };
  maxTextBytes: number;
}
