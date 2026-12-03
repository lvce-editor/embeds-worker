import { afterEach, expect, jest, test } from '@jest/globals'
import { MessagePortRpcClient, MockRpc } from '@lvce-editor/rpc'
import { createMainProcessRpc } from '../src/parts/CreateMainProcessRpc/CreateMainProcessRpc.ts'
import * as ParentRpc from '../src/parts/ParentRpc/ParentRpc.ts'

const create = jest.spyOn(MessagePortRpcClient, 'create').mockResolvedValue(MockRpc.create({ commandMap: {}, invoke: jest.fn() }))
const invokeAndTransfer = jest.fn(async (..._args: readonly unknown[]) => undefined)

afterEach(() => {
  create.mockClear()
  invokeAndTransfer.mockClear()
})

test('createMainProcessRpc uses the browser message port rpc client', async () => {
  ParentRpc.set(MockRpc.create({ commandMap: {}, invoke: jest.fn(), invokeAndTransfer }))

  await createMainProcessRpc(7)

  expect(create).toHaveBeenCalledWith({
    commandMap: expect.any(Object),
    messagePort: expect.any(MessagePort),
  })
  expect(invokeAndTransfer).toHaveBeenCalledWith(
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess',
    expect.any(MessagePort),
    'ElectronWebContentsView.handleMessagePort',
    1007,
  )
})
