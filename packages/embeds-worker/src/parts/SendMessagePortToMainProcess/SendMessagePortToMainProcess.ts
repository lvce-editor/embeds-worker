import * as ParentRpc from '../ParentRpc/ParentRpc.ts'

export const sendMessagePortToMainProcess = async (port: MessagePort, connectionId: number): Promise<void> => {
  const invokeAndTransfer = ParentRpc.invokeAndTransfer as (method: string, port: MessagePort, command: string, connectionId: number) => Promise<void>
  await invokeAndTransfer(
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess',
    port,
    'ElectronWebContentsView.handleMessagePort',
    connectionId,
  )
}
