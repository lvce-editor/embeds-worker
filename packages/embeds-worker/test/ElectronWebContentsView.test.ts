import { beforeEach, expect, jest, test } from '@jest/globals'
import * as AcceptLogin from '../src/parts/AcceptLogin/AcceptLogin.ts'
import * as CancelLogin from '../src/parts/CancelLogin/CancelLogin.ts'
import * as CapturePage from '../src/parts/CapturePage/CapturePage.ts'
import * as ElectronWebContentsView from '../src/parts/ElectronWebContentsView/ElectronWebContentsView.ts'
import * as ForwardWebContentsViewEvent from '../src/parts/ForwardWebContentsViewEvent/ForwardWebContentsViewEvent.ts'
import * as HandleLogin from '../src/parts/HandleLogin/HandleLogin.ts'
import * as MainProcess from '../src/parts/MainProcess/MainProcess.ts'
import * as ParentRpc from '../src/parts/ParentRpc/ParentRpc.ts'
import * as SetFallthroughKeyBindings from '../src/parts/SetFallthroughKeyBindings/SetFallthroughKeyBindings.ts'
import * as SetZoomLevel from '../src/parts/SetZoomLevel/SetZoomLevel.ts'
import * as ToggleDevTools from '../src/parts/ToggleDevTools/ToggleDevTools.ts'
import { createTestRpc } from './CreateTestRpc.ts'

const state: { embedsProcessInvocations: readonly unknown[][]; parentInvocations: readonly unknown[][] } = {
  embedsProcessInvocations: [],
  parentInvocations: [],
}

const setEmbedsProcessInvoke = (invoke: (method: string, ...args: readonly unknown[]) => Promise<unknown>): void => {
  MainProcess.set(
    createTestRpc({
      invoke,
    }),
  )
}

const setDefaultEmbedsProcessInvoke = (): void => {
  setEmbedsProcessInvoke(async (method: string, ...args: readonly unknown[]) => {
    state.embedsProcessInvocations = [...state.embedsProcessInvocations, [method, ...args]]
  })
}

ParentRpc.set(
  createTestRpc({
    invoke: async (method: string, ...args: readonly unknown[]) => {
      state.parentInvocations = [...state.parentInvocations, [method, ...args]]
    },
  }),
)

beforeEach(() => {
  state.embedsProcessInvocations = []
  state.parentInvocations = []
  setDefaultEmbedsProcessInvoke()
})

test('acceptLogin forwards credentials to the embeds process', async () => {
  await AcceptLogin.acceptLogin('12:1', 'admin', 'secret')

  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsView.acceptLogin', '12:1', 'admin', 'secret']])
})

test('cancelLogin forwards the challenge to the embeds process', async () => {
  await CancelLogin.cancelLogin('12:1')

  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsView.cancelLogin', '12:1']])
})

test('capturePage forwards the web contents id to the embeds process', async () => {
  const png = new Uint8Array([137, 80, 78, 71])
  setEmbedsProcessInvoke(async (method: string, ...args: readonly unknown[]) => {
    state.embedsProcessInvocations = [...state.embedsProcessInvocations, [method, ...args]]
    return png
  })

  await expect(CapturePage.capturePage('12')).resolves.toBe(png)
  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsViewFunctions.capturePage', '12']])
})

test('setAudioMuted forwards the audio state to the embeds process', async () => {
  await ElectronWebContentsView.setAudioMuted('12', true)

  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsViewFunctions.setAudioMuted', '12', true]])
})

test('web contents view commands forward their arguments to the embeds process', async () => {
  await ElectronWebContentsView.createWebContentsView('0', [2050])
  await ElectronWebContentsView.disposeWebContentsView('12')
  await ElectronWebContentsView.resizeWebContentsView('12', 1, 2, 300, 200)
  await ElectronWebContentsView.focus('12')
  await ElectronWebContentsView.openDevtools('12')
  await ElectronWebContentsView.reload('12')
  await ElectronWebContentsView.show('12')
  await ElectronWebContentsView.hide('12')
  await ElectronWebContentsView.forward('12')
  await ElectronWebContentsView.backward('12')
  await ElectronWebContentsView.getDomTree('12')
  await ElectronWebContentsView.insertCss('12', 'body {}')
  await ElectronWebContentsView.insertJavaScript('12', 'document.title')
  await ElectronWebContentsView.cancelNavigation('12')
  await ElectronWebContentsView.inspectElement('12', 10, 20)
  await ElectronWebContentsView.copyImageAt('12', 30, 40)
  await ElectronWebContentsView.getStats('12', [2050])
  await ElectronWebContentsView.setIframeSrc('12', 'https://example.com')

  expect(state.embedsProcessInvocations).toStrictEqual([
    ['ElectronWebContentsView.createWebContentsView', '0', 0, 1000],
    ['ElectronWebContentsViewFunctions.setBackgroundColor', undefined, 'white'],
    ['ElectronWebContentsViewFunctions.setFallthroughKeyBindings', undefined, [2050]],
    ['ElectronWebContentsView.disposeWebContentsView', '12'],
    ['ElectronWebContentsViewFunctions.resizeBrowserView', '12', 1, 2, 300, 200],
    ['ElectronWebContentsViewFunctions.focus', '12'],
    ['ElectronWebContentsViewFunctions.openDevtools', '12'],
    ['ElectronWebContentsViewFunctions.reload', '12'],
    ['ElectronWebContentsViewFunctions.show', '12'],
    ['ElectronWebContentsViewFunctions.hide', '12'],
    ['ElectronWebContentsViewFunctions.forward', '12'],
    ['ElectronWebContentsViewFunctions.backward', '12'],
    ['ElectronWebContentsViewFunctions.getDomTree', '12'],
    ['ElectronWebContentsViewFunctions.insertCss', '12', 'body {}'],
    ['ElectronWebContentsViewFunctions.insertJavaScript', '12', 'document.title', false],
    ['ElectronWebContentsViewFunctions.cancelNavigation', '12'],
    ['ElectronWebContentsViewFunctions.inspectElement', '12', 10, 20],
    ['ElectronWebContentsViewFunctions.copyImageAt', '12', 30, 40],
    ['ElectronWebContentsViewFunctions.getStats', '12', [2050]],
    ['ElectronWebContentsViewFunctions.setIframeSrc', '12', 'https://example.com'],
  ])
})

test.each([
  ['ERR_ABORTED', 'aborted'],
  ['ERR_FAILED', 'canceled'],
])('setIframeSrc ignores expected navigation errors: %s', async (code, message) => {
  const info = jest.spyOn(console, 'info').mockImplementation(() => {})
  const log = jest.spyOn(console, 'log').mockImplementation(() => {})
  setEmbedsProcessInvoke(async () => {
    throw { code, message }
  })

  await ElectronWebContentsView.setIframeSrc('12', 'https://example.com')

  expect(info).toHaveBeenCalledWith(`[embeds worker] navigation to https://example.com ${message}`)
  info.mockRestore()
  log.mockRestore()
})

test('setIframeSrc loads the fallback page for other navigation errors', async () => {
  const log = jest.spyOn(console, 'log').mockImplementation(() => {})
  setEmbedsProcessInvoke(async (method: string, ...args: readonly unknown[]) => {
    state.embedsProcessInvocations = [...state.embedsProcessInvocations, [method, ...args]]
    if (method === 'ElectronWebContentsViewFunctions.setIframeSrc') {
      throw { code: 'ERR_UNKNOWN', message: 'network error' }
    }
  })

  await ElectronWebContentsView.setIframeSrc('12', 'https://example.com')

  expect(state.embedsProcessInvocations).toStrictEqual([
    ['ElectronWebContentsViewFunctions.setIframeSrc', '12', 'https://example.com'],
    ['ElectronWebContentsViewFunctions.setIframeSrcFallback', '12', 'ERR_UNKNOWN', 'network error', 'https://example.com'],
  ])
  log.mockRestore()
})

test('setIframeSrc contains fallback failures', async () => {
  const log = jest.spyOn(console, 'log').mockImplementation(() => {})
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  setEmbedsProcessInvoke(async () => {
    throw { code: 'ERR_UNKNOWN', message: 'network error' }
  })

  await ElectronWebContentsView.setIframeSrc('12', 'https://example.com')

  expect(warn).toHaveBeenCalledWith('Failed to set iframe src', { code: 'ERR_UNKNOWN', message: 'network error' })
  log.mockRestore()
  warn.mockRestore()
})

test('fallthrough keybindings are forwarded to the embeds process', async () => {
  await SetFallthroughKeyBindings.setFallthroughKeyBindings('12', [2050, 3074])

  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsViewFunctions.setFallthroughKeyBindings', '12', [2050, 3074]]])
})

test('setZoomLevel forwards the zoom level to the embeds process', async () => {
  await SetZoomLevel.setZoomLevel('12', 0.5)

  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsViewFunctions.setZoomLevel', '12', 0.5]])
})

test('toggleDevTools forwards to the embeds process', async () => {
  await ToggleDevTools.toggleDevTools('12')

  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsViewFunctions.toggleDevTools', '12']])
})

test('handleLogin forwards the web contents id and challenge to the renderer worker', async () => {
  const challenge = {
    host: 'example.com',
    requestId: '12:1',
  }

  await HandleLogin.handleLogin('12', challenge)

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleLogin', '12', challenge]])
})

test('navigation events preserve the web contents id', async () => {
  const handleDidNavigate = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handleDidNavigate')

  await handleDidNavigate('12', 'https://example.com')

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleDidNavigate', '12', 'https://example.com']])
})

test('keybinding events preserve the web contents id', async () => {
  const handleKeyBinding = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handleKeyBinding')

  await handleKeyBinding('12', 2050)

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleKeyBinding', '12', 2050]])
})

test('favicon events preserve the web contents id', async () => {
  const handlePageFaviconUpdated = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handlePageFaviconUpdated')

  await handlePageFaviconUpdated('12', ['https://example.com/favicon.png'])

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handlePageFaviconUpdated', '12', ['https://example.com/favicon.png']]])
})

test('audio state changes preserve the web contents id', async () => {
  const handleAudioStateChanged = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handleAudioStateChanged')

  await handleAudioStateChanged('12', true)

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleAudioStateChanged', '12', true]])
})

test('window open events preserve the opener and child web contents ids', async () => {
  const handleWindowOpen = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handleWindowOpen')

  await handleWindowOpen('12', '13', 'https://example.com/docs', 'foreground-tab')

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleWindowOpen', '12', '13', 'https://example.com/docs', 'foreground-tab']])
})

test('destroyed events preserve the child web contents id', async () => {
  await ElectronWebContentsView.handleBrowserViewDestroyed('13')

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleBrowserViewDestroyed', '13']])
})

test('context menu events retain the existing renderer signature', async () => {
  const event = { x: 1, y: 2 }
  const handleContextMenu = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handleContextMenu', false)

  await handleContextMenu('12', event)

  expect(state.parentInvocations).toStrictEqual([['ElectronBrowserView.handleContextMenu', event]])
})

test('workflow navigation propagates load errors instead of loading a fallback', async () => {
  setEmbedsProcessInvoke(async () => {
    throw new Error('navigation failed')
  })
  await expect(ElectronWebContentsView.navigate(12, 'https://example.com')).rejects.toThrow('navigation failed')
})

test('workflow commands forward the target tab and native key modifiers', async () => {
  await ElectronWebContentsView.navigate(12, 'https://example.com')
  await ElectronWebContentsView.pressKey(12, 'L', ['shift'])
  expect(state.embedsProcessInvocations).toStrictEqual([
    ['ElectronWebContentsViewFunctions.setIframeSrc', 12, 'https://example.com'],
    ['ElectronWebContentsViewFunctions.pressKey', 12, 'L', ['shift']],
  ])
})

test('passes the requesting window through native view creation', async () => {
  await ElectronWebContentsView.createWebContentsView('0', [2050], 7)
  expect(state.embedsProcessInvocations).toStrictEqual([
    ['ElectronWebContentsView.createWebContentsView', '0', 7, 1007],
    ['ElectronWebContentsViewFunctions.setBackgroundColor', undefined, 'white'],
    ['ElectronWebContentsViewFunctions.setFallthroughKeyBindings', undefined, [2050]],
  ])
})

test('password action forwards only tab identity and action, without credentials', async () => {
  await expect(ElectronWebContentsView.passwords(12, 'fill')).resolves.toBeUndefined()
  expect(state.embedsProcessInvocations).toStrictEqual([['ElectronWebContentsViewFunctions.passwords', 12, 'fill']])
})
