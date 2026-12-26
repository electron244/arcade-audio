// The play queue. `list` keeps the original song order; `order` is the sequence of
// indexes actually played (reshuffled when shuffle is on) and `pos` the place in it.
// `token` changes every time a track should (re)start, even if it is the same song.

function range(n) {
  return Array.from({ length: n }, (_, i) => i);
}

function shuffled(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function orderFor(length, current, shuffle) {
  if (!shuffle) return { order: range(length), pos: current };
  return { order: [current, ...shuffled(range(length).filter((i) => i !== current))], pos: 0 };
}

export function initQueue({ list, index, shuffle, repeat }) {
  return { list, ...orderFor(list.length, index, shuffle && list.length > 0), token: 0, playing: false, shuffle, repeat };
}

const start = (state, pos) => ({ ...state, pos, token: state.token + 1, playing: true });

export function queueReducer(state, action) {
  switch (action.type) {
    case "LOAD": {
      if (!action.list.length) return state;
      const shuffle = action.shuffle ?? state.shuffle;
      const index = action.index ?? (shuffle ? Math.floor(Math.random() * action.list.length) : 0);
      const next = { ...state, shuffle, list: action.list, ...orderFor(action.list.length, index, shuffle) };
      return start(next, next.pos);
    }
    case "JUMP":
      return action.pos < state.order.length ? start(state, action.pos) : state;
    case "NEXT": {
      if (!state.order.length) return state;
      if (state.pos + 1 < state.order.length) return start(state, state.pos + 1);
      // End of the queue: pressing "next" wraps round, finishing the last song only does on repeat-all.
      if (action.auto && state.repeat !== "all") return { ...state, pos: 0, token: state.token + 1, playing: false };
      return start(state, 0);
    }
    case "PREV":
      if (!state.order.length) return state;
      return start(state, (state.pos - 1 + state.order.length) % state.order.length);
    case "RESTART":
      return start(state, state.pos);
    case "PLAY_NEXT": {
      if (!state.list.length) return start({ ...state, list: [action.song], order: [0] }, 0);
      const order = [...state.order];
      order.splice(state.pos + 1, 0, state.list.length);
      return { ...state, list: [...state.list, action.song], order };
    }
    case "TOGGLE_SHUFFLE": {
      const shuffle = !state.shuffle;
      if (!state.list.length) return { ...state, shuffle };
      return { ...state, shuffle, ...orderFor(state.list.length, state.order[state.pos], shuffle) };
    }
    case "CYCLE_REPEAT":
      return { ...state, repeat: { off: "all", all: "one", one: "off" }[state.repeat] };
    case "PLAYING":
      return state.list.length && state.playing !== action.value ? { ...state, playing: action.value } : state;
    default:
      return state;
  }
}
