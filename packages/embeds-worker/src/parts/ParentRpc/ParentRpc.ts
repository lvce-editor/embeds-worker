import { RendererWorker } from '@lvce-editor/rpc-registry'

export const invokeAndTransfer = (method: string, ...params: readonly unknown[]): Promise<unknown> =>
  RendererWorker.invokeAndTransfer(method, ...params)

export const set = (...args: Readonly<Parameters<typeof RendererWorker.set>>): ReturnType<typeof RendererWorker.set> => RendererWorker.set(...args)

export const invokeAny = <T = unknown>(method: string, ...params: readonly unknown[]): Promise<T> =>
  (RendererWorker.invoke as (method: string, ...params: readonly unknown[]) => Promise<T>)(method, ...params)
