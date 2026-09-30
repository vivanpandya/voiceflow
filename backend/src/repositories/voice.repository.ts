export interface VoiceRecord {
  id: string;
  text: string;
  language: string;
  voice: string;
  audioUrl?: string;
  createdAt: Date;
}

export interface VoiceRepository {
  create(record: VoiceRecord): Promise<VoiceRecord>;

  findById(id: string): Promise<VoiceRecord | null>;

  findAll(): Promise<VoiceRecord[]>;

  deleteById(id: string): Promise<void>;
}