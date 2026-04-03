const CONST = {
  SOCKET_EVENTS: {
    PLAYER_JOINED: "player_joined",
    GAME_STARTED_BROADCAST: "game_started_broadcast",
    ROUND_START: "round_start",
    YOUR_WORD: "your_word",
    TIMER_TICK: "timer_tick",
    GUESS_RESULT: "guess_result",
    CHAT_MESSAGE: "chat_message",
    ROUND_END: "round_end",
    GAME_OVER: "game_over",
    ERROR: "error",
    JOIN_ROOM: "join_room",
    START_GAME: "start_game",
  },
} as const;

export default CONST;
