export enum QuestionType {
  LONG_TEXT = 'long_text',
  SHORT_TEXT = 'short_text',
  MULTIPLE_CHOICE = 'multiple_choice',
  RATING = 'rating',
  VOICE = 'voice_recording'
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  options?: QuestionOption[];
  required: boolean;
  maxDuration?: number; // for voice
}

export interface Form {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  responses: FormResponse[];
  createdAt: string;
}

export interface FormResponse {
  id: string;
  date: string;
  answers: Record<string, string | number | string[]>; // questionId -> answer
}

export enum ViewMode {
  DASHBOARD = 'dashboard',
  EDITOR = 'editor',
  VIEWER = 'viewer',
  INSIGHTS = 'insights',
  RESPONSES = 'responses'
}