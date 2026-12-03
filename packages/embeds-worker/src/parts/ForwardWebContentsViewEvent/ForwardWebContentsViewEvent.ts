import * as Rpc from '../ParentRpc/ParentRpc.ts'

export const forwardWebContentsViewEvent =
  (method: string, includeId = true): ((id: unknown, ...args: readonly unknown[]) => Promise<unknown>) =>
  (id, ...args) => {
    return Rpc.invokeAny(method, ...(includeId ? [id, ...args] : args))
  }
