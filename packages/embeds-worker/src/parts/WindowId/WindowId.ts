const state = {
  windowId: 0,
}

export const set = (windowId: number): void => {
  state.windowId = windowId
}

export const get = (): number => {
  return state.windowId
}
