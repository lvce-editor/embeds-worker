import { expect, test } from '@jest/globals'
import { commandMap } from '../src/parts/MainProcessCommandMap/MainProcessCommandMap.ts'
import * as ParentRpc from '../src/parts/ParentRpc/ParentRpc.ts'
import { createTestRpc } from './CreateTestRpc.ts'

test('preserves the context menu payload from the direct main-process connection', async () => {
  const invocations: unknown[][] = []
  ParentRpc.set(
    createTestRpc({
      invoke: async (method: string, ...args: readonly unknown[]) => {
        invocations.push([method, ...args])
      },
    }),
  )
  const event = { browserViewId: 12, isEditable: true, linkURL: 'https://example.com/', x: 10, y: 20 }

  // Main process sends one payload containing browserViewId, with no leading ID.
  await commandMap['ElectronBrowserView.handleContextMenu'](event)

  expect(invocations).toStrictEqual([['ElectronBrowserView.handleContextMenu', event]])
})

test('forwards authentication challenges from the direct main-process connection', async () => {
  const invocations: unknown[][] = []
  ParentRpc.set(
    createTestRpc({
      invoke: async (method: string, ...args: readonly unknown[]) => {
        invocations.push([method, ...args])
      },
    }),
  )
  const challenge = {
    host: 'localhost',
    isProxy: false,
    port: 80,
    realm: 'Test',
    requestId: '12:1',
    scheme: 'basic',
    url: 'http://localhost/private',
  }

  await commandMap['ElectronBrowserView.handleLogin']('12', challenge)

  expect(invocations).toStrictEqual([['ElectronBrowserView.handleLogin', '12', challenge]])
})
