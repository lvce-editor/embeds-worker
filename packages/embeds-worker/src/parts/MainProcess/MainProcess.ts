import { MainProcess as MainProcessRpc } from '@lvce-editor/rpc-registry'

export const invokeAny = <T = unknown>(method: string, ...params: readonly unknown[]): Promise<T> =>
  (MainProcessRpc.invoke as (method: string, ...params: readonly unknown[]) => Promise<T>)(method, ...params)

export const set = (...args: Readonly<Parameters<typeof MainProcessRpc.set>>): ReturnType<typeof MainProcessRpc.set> => MainProcessRpc.set(...args)
