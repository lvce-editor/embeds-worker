import { expect, jest, test } from '@jest/globals'
import { PlainMessagePortRpc, type Rpc } from '@lvce-editor/rpc'
import { MainProcess as MainProcessRpc } from '@lvce-editor/rpc-registry'
import { createMainProcessRpc } from '../src/parts/CreateMainProcessRpc/CreateMainProcessRpc.ts'
import * as ParentRpc from '../src/parts/ParentRpc/ParentRpc.ts'
import { createTestRpc } from './CreateTestRpc.ts'

test('createMainProcessRpc connects the worker and the main process over the transferred port', async () => {
  let peer: Rpc | undefined
  const invokeAndTransfer = jest.fn<(method: string, port: MessagePort, command: string, connectionId: number) => Promise<void>>()
  invokeAndTransfer.mockImplementation(async (_method, port) => {
    peer = await PlainMessagePortRpc.create({
      commandMap: { ping: () => 'pong' },
      messagePort: port,
    })
  })
  ParentRpc.set(createTestRpc({ invoke: jest.fn(), invokeAndTransfer }))

  await createMainProcessRpc(7)

  try {
    expect(invokeAndTransfer).toHaveBeenCalledWith(
      'SendMessagePortToMainProcess.sendMessagePortToMainProcess',
      expect.any(MessagePort),
      'ElectronWebContentsView.handleMessagePort',
      1007,
    )
    await expect(MainProcessRpc.invoke('ping')).resolves.toBe('pong')
  } finally {
    await MainProcessRpc.dispose()
    await peer?.dispose()
  }
})
