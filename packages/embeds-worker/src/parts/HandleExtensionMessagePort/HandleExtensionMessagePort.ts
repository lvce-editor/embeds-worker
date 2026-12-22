import { type Rpc, PlainMessagePortRpc } from '@lvce-editor/rpc'
import * as CreateExtensionViewCommandMap from '../CreateExtensionViewCommandMap/CreateExtensionViewCommandMap.ts'
import * as ParentRpc from '../ParentRpc/ParentRpc.ts'

interface RpcWithIpc extends Rpc {
  readonly ipc: { execute: (method: string, ...args: readonly unknown[]) => Promise<unknown> }
}

export const handleExtensionMessagePort = async (port: MessagePort): Promise<void> => {
  const owner = crypto.randomUUID()
  let closed = false
  const commandMap = CreateExtensionViewCommandMap.createExtensionViewCommandMap(owner, () => closed)
  const handleClose = async (): Promise<void> => {
    closed = true
    try {
      await CreateExtensionViewCommandMap.disposeViews(owner)
    } finally {
      // The renderer worker keeps this worker alive while an extension is connected.
      await ParentRpc.invokeAny('SimpleBrowserHost.releaseWebContentsView')
    }
  }
  port.addEventListener('close', () => void handleClose().catch(console.error), { once: true })
  const rpc = (await PlainMessagePortRpc.create({ commandMap: {}, messagePort: port })) as RpcWithIpc
  // Command maps are registered for the whole worker. Bind the commands to this port instead,
  // so that extensions cannot call other commands or control views that they did not create.
  rpc.ipc.execute = async (method, ...args): Promise<unknown> => {
    const command = commandMap.get(method)
    if (!command) {
      throw new Error(`Command not found ${method}`)
    }
    return command(...args)
  }
}
