import * as CreateMainProcessRpc from '../CreateMainProcessRpc/CreateMainProcessRpc.ts'
import * as ExtensionViews from '../ExtensionViews/ExtensionViews.ts'
import * as MainProcess from '../MainProcess/MainProcess.ts'
import * as WindowId from '../WindowId/WindowId.ts'

export type ExtensionViewCommand = (...args: readonly unknown[]) => Promise<unknown>

const disposeView = async (id: number): Promise<void> => {
  ExtensionViews.remove(id)
  await MainProcess.invokeAny('ElectronWebContentsView.disposeWebContentsView', id)
}

export const disposeViews = async (owner: string): Promise<void> => {
  await Promise.all(ExtensionViews.getIds(owner).map(disposeView))
}

// The commands used by createElectronWebContentsView in the extension api.
export const createExtensionViewCommandMap = (owner: string, isClosed: () => boolean): ReadonlyMap<string, ExtensionViewCommand> => {
  const assertOwner = (id: unknown): void => {
    if (ExtensionViews.getOwner(id) !== owner) {
      throw new Error(`Web contents view not found ${id}`)
    }
  }

  const createWebContentsView = async (): Promise<number> => {
    const windowId = WindowId.get()
    const connectionId = CreateMainProcessRpc.getConnectionId(windowId)
    const id = await MainProcess.invokeAny<number>('ElectronWebContentsView.createWebContentsView', 0, windowId, connectionId)
    ExtensionViews.add(id, owner)
    if (isClosed()) {
      await disposeView(id)
      throw new Error('Extension connection is closed')
    }
    await MainProcess.invokeAny('ElectronWebContentsViewFunctions.setBackgroundColor', id, 'white')
    return id
  }

  const disposeWebContentsView = async (id: unknown): Promise<void> => {
    assertOwner(id)
    await disposeView(Number(id))
  }

  const forward = (method: string): ExtensionViewCommand => {
    return async (id: unknown, ...args: readonly unknown[]): Promise<unknown> => {
      assertOwner(id)
      return MainProcess.invokeAny(`ElectronWebContentsViewFunctions.${method}`, id, ...args)
    }
  }

  return new Map<string, ExtensionViewCommand>([
    ['ElectronWebContentsView.click', forward('click')],
    ['ElectronWebContentsView.createWebContentsView', createWebContentsView],
    ['ElectronWebContentsView.disposeWebContentsView', disposeWebContentsView],
    ['ElectronWebContentsView.getStats', forward('getStats')],
    ['ElectronWebContentsView.hide', forward('hide')],
    ['ElectronWebContentsView.insertJavaScript', forward('insertJavaScript')],
    ['ElectronWebContentsView.reload', forward('reload')],
    ['ElectronWebContentsView.setIframeSrc', forward('setIframeSrc')],
  ])
}
