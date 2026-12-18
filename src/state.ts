export interface BotState {
  jumahToday: boolean;
  lastReplyAt: number;
}

export const state: BotState = {
  jumahToday: true,
  lastReplyAt: 0,
};
