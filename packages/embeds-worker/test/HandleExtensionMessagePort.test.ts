import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { type Rpc, PlainMessagePortRpc } from '@lvce-editor/rpc'
import { handleExtensionMessagePort } from '../src/parts/HandleExtensionMessagePort/HandleExtensionMessagePort.ts'
import * as MainProcess from '../src/parts/MainProcess/MainProcess.ts'
import { commandMap } from '../src/parts/MainProcessCommandMap/MainProcessCommandMap.ts'
import * as ParentRpc from '../src/parts/ParentRpc/ParentRpc.ts'
import * as WindowId from '../src/parts/WindowId/WindowId.ts'
import { createTestRpc } from './CreateTestRpc.ts'

type Invoke = (method: string, ...params: readonly unknown[]) => unknown

const mainProcess = jest.fn<Invoke>()
const parent = jest.fn<Invoke>()
const state: { nextId: number; releases: readonly PromiseWithResolvers<void>[]; rpcs: readonly Rpc[] } = { nextId: 12, releases: [], rpcs: [] }

const connect = async (): Promise<Rpc> => {
  const { port1, port2 } = new MessageChannel()
  await handleExtensionMessagePort(port2)
  const rpc = await PlainMessagePortRpc.create({ commandMap: {}, messagePort: port1 })
  state.rpcs = [...state.rpcs, rpc]
  return rpc
}

const disconnect = async (rpc: Rpc): Promise<void> => {
  const release = Promise.withResolvers<void>()
  state.releases = [...state.releases, release]
  state.rpcs = state.rpcs.filter((item) => item !== rpc)
  await rpc.dispose()
  await release.promise
}

beforeEach(() => {
  state.nextId = 12
  parent.mockReset()
  parent.mockImplementation((method) => {
    if (method !== 'SimpleBrowserHost.releaseWebContentsView') {
      return
    }

    const [release, ...releases] = state.releases
    state.releases = releases
    release.resolve()
  })
  mainProcess.mockReset()
  mainProcess.mockImplementation((method) => {
    return method === 'ElectronWebContentsView.createWebContentsView' ? state.nextId++ : undefined
  })
  MainProcess.set(createTestRpc({ invoke: mainProcess }))
  ParentRpc.set(createTestRpc({ invoke: parent }))
  WindowId.set(7)
})

afterEach(async () => {
  for (const rpc of state.rpcs) {
    await disconnect(rpc)
  }
})

test('creates views in the window of the worker without changing its keybindings', async () => {
  const rpc = await connect()

  await expect(rpc.invoke('ElectronWebContentsView.createWebContentsView', 0, [])).resolves.toBe(12)

  expect(mainProcess.mock.calls).toStrictEqual([
    ['ElectronWebContentsView.createWebContentsView', 0, 7, 1007],
    ['ElectronWebContentsViewFunctions.setBackgroundColor', 12, 'white'],
  ])
})

test('forwards the commands of the extension api', async () => {
  const rpc = await connect()
  const id = await rpc.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  mainProcess.mockClear()
  mainProcess.mockReturnValue('result')

  await expect(rpc.invoke('ElectronWebContentsView.setIframeSrc', id, 'https://example.com')).resolves.toBe('result')
  await rpc.invoke('ElectronWebContentsView.click', id, '.play')
  await rpc.invoke('ElectronWebContentsView.insertJavaScript', id, 'play()', true)
  await rpc.invoke('ElectronWebContentsView.getStats', id)
  await rpc.invoke('ElectronWebContentsView.hide', id)
  await rpc.invoke('ElectronWebContentsView.reload', id)
  await rpc.invoke('ElectronWebContentsView.disposeWebContentsView', id)

  expect(mainProcess.mock.calls).toStrictEqual([
    ['ElectronWebContentsViewFunctions.setIframeSrc', 12, 'https://example.com'],
    ['ElectronWebContentsViewFunctions.click', 12, '.play'],
    ['ElectronWebContentsViewFunctions.insertJavaScript', 12, 'play()', true],
    ['ElectronWebContentsViewFunctions.getStats', 12],
    ['ElectronWebContentsViewFunctions.hide', 12],
    ['ElectronWebContentsViewFunctions.reload', 12],
    ['ElectronWebContentsView.disposeWebContentsView', 12],
  ])
})

test('navigation errors reach the extension', async () => {
  const rpc = await connect()
  const id = await rpc.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  mainProcess.mockImplementation(() => {
    throw new Error('navigation failed')
  })

  await expect(rpc.invoke('ElectronWebContentsView.setIframeSrc', id, 'https://example.com')).rejects.toThrow('navigation failed')
})

test.each(['ElectronWebContentsView.acceptLogin', 'ElectronWebContentsView.passwords', 'Exit.exit', 'Initialize.initialize'])(
  'rejects the command %s',
  async (method) => {
    const rpc = await connect()

    await expect(rpc.invoke(method)).rejects.toThrow(`Command not found ${method}`)
    expect(mainProcess).not.toHaveBeenCalled()
  },
)

test('rejects views that belong to the browser or to another extension', async () => {
  const rpc = await connect()
  const other = await connect()
  const otherId = await other.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  mainProcess.mockClear()

  await expect(rpc.invoke('ElectronWebContentsView.insertJavaScript', otherId, 'alert()')).rejects.toThrow('Web contents view not found 12')
  await expect(rpc.invoke('ElectronWebContentsView.disposeWebContentsView', otherId)).rejects.toThrow('Web contents view not found 12')
  await expect(rpc.invoke('ElectronWebContentsView.getStats', 99)).rejects.toThrow('Web contents view not found 99')
  expect(mainProcess).not.toHaveBeenCalled()
})

test('closing the connection disposes its views and popups and releases the worker', async () => {
  const rpc = await connect()
  const other = await connect()
  await rpc.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  await other.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  await commandMap['ElectronBrowserView.handleWindowOpen'](12, 20, 'https://example.com', 'new-window')
  mainProcess.mockClear()

  await disconnect(rpc)

  expect(mainProcess.mock.calls).toStrictEqual([
    ['ElectronWebContentsView.disposeWebContentsView', 12],
    ['ElectronWebContentsView.disposeWebContentsView', 20],
  ])
  expect(parent.mock.calls).toStrictEqual([['SimpleBrowserHost.releaseWebContentsView']])
})

test('a view that is created while the connection closes is disposed', async () => {
  const rpc = await connect()
  const started = Promise.withResolvers<void>()
  const created = Promise.withResolvers<number>()
  const disposed = Promise.withResolvers<unknown>()
  mainProcess.mockImplementation((method, id) => {
    if (method === 'ElectronWebContentsView.createWebContentsView') {
      started.resolve()
      return created.promise
    }
    disposed.resolve([method, id])
    return undefined
  })
  void rpc.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  await started.promise
  await disconnect(rpc)

  created.resolve(12)

  await expect(disposed.promise).resolves.toStrictEqual(['ElectronWebContentsView.disposeWebContentsView', 12])
})

test('events of extension views are not sent to the browser', async () => {
  const rpc = await connect()
  await rpc.invoke('ElectronWebContentsView.createWebContentsView', 0, [])
  mainProcess.mockClear()

  await commandMap['ElectronBrowserView.handleDidNavigate'](12, 'https://example.com')
  await commandMap['ElectronBrowserView.handleContextMenu']({ browserViewId: 12 })
  await commandMap['ElectronBrowserView.handleWindowOpen'](12, 13, 'https://example.com', 'new-window')
  await commandMap['ElectronBrowserView.handleTitleUpdated'](13, 'popup')
  await commandMap['ElectronBrowserView.handleLogin']('12', { requestId: '12:1' })
  expect(parent).not.toHaveBeenCalled()
  expect(mainProcess.mock.calls).toStrictEqual([['ElectronWebContentsView.cancelLogin', '12:1']])

  await commandMap['ElectronBrowserView.handleBrowserViewDestroyed'](12)
  expect(parent).not.toHaveBeenCalled()
  await expect(rpc.invoke('ElectronWebContentsView.getStats', 12)).rejects.toThrow('Web contents view not found 12')

  await commandMap['ElectronBrowserView.handleDidNavigate'](30, 'https://example.com')
  expect(parent.mock.calls).toStrictEqual([['ElectronBrowserView.handleDidNavigate', 30, 'https://example.com']])
})
