import * as CreateMainProcessRpc from '../CreateMainProcessRpc/CreateMainProcessRpc.ts'
import * as WindowId from '../WindowId/WindowId.ts'

export const initialize = async (windowId: number): Promise<void> => {
  WindowId.set(windowId)
  await CreateMainProcessRpc.createMainProcessRpc(windowId)
}
