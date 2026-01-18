export type Sender = 'user' | 'ai';
export type Language = 'en' | 'zh';

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  subtext?: string; // The hidden "truth" behind the NPD's words
  isRevealed?: boolean; // Whether the user has used the "translator" on this message
  timestamp: number;
}

export interface GameState {
  san: number; // Sanity value (0-100)
  intimacy: number; // Intimacy/Attachment value (0-100)
  status: 'intro' | 'playing' | 'game_over_sanity' | 'win_freedom';
  turnCount: number;
}

export interface AIResponseSchema {
  reply: string;
  subtext: string;
  sanChange: number;
  intimacyChange: number;
  gameStatus: 'CONTINUE' | 'GAME_OVER_SANITY' | 'WIN_FREEDOM';
  phaseAnalysis: string;
  options: string[]; // 3 choice options for the user
}