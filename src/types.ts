export type Language = 'en' | 'vi';

export type ViewMode = 'release' | 'vault';

export type IntensityLevel = 1 | 2 | 3 | 4 | 5;

export type TriggerId =
  | 'work'
  | 'chores'
  | 'husband'
  | 'family'
  | 'errands'
  | 'tired'
  | 'other';

export interface AngerEntry {
  id: string;
  ownerId: string;
  content: string;
  intensity: IntensityLevel;
  trigger: TriggerId;
  reflection: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface CreateEntryInput {
  ownerId: string;
  content: string;
  intensity: IntensityLevel;
  trigger: TriggerId;
}

export const TRIGGER_IDS: readonly TriggerId[] = [
  'work',
  'chores',
  'husband',
  'family',
  'errands',
  'tired',
  'other',
] as const;

export const INTENSITY_LEVELS: readonly IntensityLevel[] = [1, 2, 3, 4, 5] as const;

export const MAX_CONTENT_LENGTH = 4000;
export const MAX_REFLECTION_LENGTH = 2000;
