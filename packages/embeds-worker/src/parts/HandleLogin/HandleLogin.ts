import * as Rpc from '../ParentRpc/ParentRpc.ts'

export const handleLogin = (id: string, challenge: unknown): Promise<unknown> => {
  return Rpc.invokeAny('ElectronBrowserView.handleLogin', id, challenge)
}
