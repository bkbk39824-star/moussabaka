export type DifficultyLevel = 'سهل' | 'متوسط' | 'صعب';

export interface Question {
  id: string;
  difficulty: DifficultyLevel;
  points: number;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface TieBreaker {
  prompt: string;
  answer: string;
  explanation: string;
  points: number;
}

export interface Competition {
  id: string;
  number: number;
  domain: string;
  title: string;
  subtitle: string;
  description: string;
  rules: string[];
  scoringSummary: string;
  durationMinutes: number;
  questions: Question[];
  tieBreaker: TieBreaker;
}

export interface Team {
  id: string;
  name: string;
  motto: string;
  captain: string;
  membersCount: number;
  scoresByRound: Record<string, number>;
  bonusPoints: number;
}

export interface ScheduleItem {
  time: string;
  duration: string;
  segment: string;
  details: string;
  responsible: string;
}

export interface TournamentMatch {
  id: string;
  stage: 'ربع النهائي' | 'نصف النهائي' | 'النهائي';
  label: string;
  teamAId: string;
  teamBId: string;
  scoreA: number;
  scoreB: number;
  winnerId: string | null;
}

export type TeamGameType =
  | 'minute_challenge'
  | 'surprise_box'
  | 'who_am_i'
  | 'missing_word'
  | 'true_false'
  | 'spot_error'
  | 'fastest_answer'
  | 'sentence_race';

export interface MinuteChallengeDeck {
  id: string;
  title: string;
  items: { prompt: string; answer: string }[];
}

export interface SurpriseBoxItem {
  id: number;
  label: string;
  kind: 'سؤال لغوي' | 'تحدي ارتجال' | 'مضاعفة النقاط' | 'هدية تشجيعية' | 'سؤال بلاغي';
  points: number;
  prompt: string;
  answer: string;
}

export interface WhoAmIItem {
  id: string;
  name: string;
  era: string;
  clues: [string, string, string];
  summary: string;
}

export interface MissingWordItem {
  id: string;
  source: string;
  sentenceWithBlank: string;
  missingWord: string;
  hint: string;
}

export interface TrueFalseItem {
  id: string;
  statement: string;
  isTrue: boolean;
  correction: string;
}

export interface SpotErrorItem {
  id: string;
  faultySentence: string;
  errorPhrase: string;
  correctedSentence: string;
  rule: string;
}

export interface FastestAnswerItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface SentenceRaceItem {
  id: string;
  theme: string;
  scrambledWords: string[];
  correctSentence: string;
  moral: string;
}

export type FestivalTrackId =
  | 'hard_riddles'
  | 'iq_observation'
  | 'unusual_grammar'
  | 'arabic_secrets'
  | 'grand_final';

export interface FestivalCard {
  id: string;
  cardNumber: number;
  trackId: FestivalTrackId;
  categoryLabel: string;
  skillFocus: string;
  difficulty: 'متقدم' | 'نخبوي' | 'حاسم';
  timeLimitSeconds: number;
  points: number;
  question: string;
  clue?: string;
  answer: string;
  explanation: string;
}

export interface FestivalTrack {
  id: FestivalTrackId;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  isGrandFinal?: boolean;
  cards: FestivalCard[];
}

