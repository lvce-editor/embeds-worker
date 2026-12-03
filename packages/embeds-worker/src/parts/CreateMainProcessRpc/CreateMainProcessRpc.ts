import { MessagePortRpcClient } from '@lvce-editor/rpc'
import * as MainProcess from '../MainProcess/MainProcess.ts'
import * as MainProcessCommandMap from '../MainProcessCommandMap/MainProcessCommandMap.ts'
import { sendMessagePortToMainProcess } from '../SendMessagePortToMainProcess/SendMessagePortToMainProcess.ts'

const connectionIdForWindow = (windowId: number): number => 1000 + windowId

export const createMainProcessRpc = async (windowId: number): Promise<void> => {
  const { port1, port2 } = new MessageChannel()
  const connectionId = connectionIdForWindow(windowId)
  await sendMessagePortToMainProcess(port2, connectionId)
  const rpc = await MessagePortRpcClient.create({
    commandMap: MainProcessCommandMap.commandMap,
    messagePort: port1,
  })
  MainProcess.set(rpc)
}

export const getConnectionId = (windowId: number): number => connectionIdForWindow(windowId)
