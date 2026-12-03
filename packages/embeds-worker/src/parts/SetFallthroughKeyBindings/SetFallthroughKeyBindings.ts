import * as MainProcess from '../MainProcess/MainProcess.ts'

export const setFallthroughKeyBindings = (id: string, fallthroughKeybindings: readonly number[]): Promise<void> => {
  return MainProcess.invokeAny('ElectronWebContentsViewFunctions.setFallthroughKeyBindings', id, fallthroughKeybindings)
}
