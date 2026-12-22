import * as CancelLogin from '../CancelLogin/CancelLogin.ts'
import * as ExtensionViews from '../ExtensionViews/ExtensionViews.ts'
import * as ForwardWebContentsViewEvent from '../ForwardWebContentsViewEvent/ForwardWebContentsViewEvent.ts'
import * as HandleLogin from '../HandleLogin/HandleLogin.ts'

// Extensions control their views only through commands, and the browser does not know these views.
const forwardBrowserEvent = (method: string): ((id: unknown, ...args: readonly unknown[]) => Promise<unknown>) => {
  const forward = ForwardWebContentsViewEvent.forwardWebContentsViewEvent(method)
  return async (id, ...args) => (ExtensionViews.getOwner(id) ? undefined : forward(id, ...args))
}

const handleAudioStateChanged = forwardBrowserEvent('ElectronBrowserView.handleAudioStateChanged')
const forwardBrowserViewDestroyed = forwardBrowserEvent('ElectronBrowserView.handleBrowserViewDestroyed')
const handleBrowserViewDestroyed = async (id: unknown): Promise<unknown> => {
  if (ExtensionViews.getOwner(id)) {
    ExtensionViews.remove(Number(id))
    return undefined
  }
  return forwardBrowserViewDestroyed(id)
}
// Direct events already contain browserViewId inside the payload; preserve the first argument.
const forwardContextMenu = ForwardWebContentsViewEvent.forwardWebContentsViewEvent('ElectronBrowserView.handleContextMenu')
const handleContextMenu = async (event: Readonly<{ browserViewId?: unknown }>): Promise<unknown> => {
  return ExtensionViews.getOwner(event.browserViewId) ? undefined : forwardContextMenu(event)
}
const handleDidNavigate = forwardBrowserEvent('ElectronBrowserView.handleDidNavigate')
const handleKeyBinding = forwardBrowserEvent('ElectronBrowserView.handleKeyBinding')
const handlePageFaviconUpdated = forwardBrowserEvent('ElectronBrowserView.handlePageFaviconUpdated')
const handleTitleUpdated = forwardBrowserEvent('ElectronBrowserView.handleTitleUpdated')
const handleWillNavigate = forwardBrowserEvent('ElectronBrowserView.handleWillNavigate')
const forwardWindowOpen = forwardBrowserEvent('ElectronBrowserView.handleWindowOpen')
const handleWindowOpen = async (id: unknown, childId: unknown, ...args: readonly unknown[]): Promise<unknown> => {
  const owner = ExtensionViews.getOwner(id)
  if (owner) {
    // The popup is disposed together with the connection of its opener.
    ExtensionViews.add(Number(childId), owner)
    return undefined
  }
  return forwardWindowOpen(id, childId, ...args)
}
const handleLogin = async (id: string, challenge: Readonly<{ requestId: string }>): Promise<unknown> => {
  // Extensions cannot answer login challenges.
  return ExtensionViews.getOwner(id) ? CancelLogin.cancelLogin(challenge.requestId) : HandleLogin.handleLogin(id, challenge)
}

export const commandMap = {
  'ElectronBrowserView.handleAudioStateChanged': handleAudioStateChanged,
  'ElectronBrowserView.handleBrowserViewDestroyed': handleBrowserViewDestroyed,
  'ElectronBrowserView.handleContextMenu': handleContextMenu,
  'ElectronBrowserView.handleDidNavigate': handleDidNavigate,
  'ElectronBrowserView.handleKeyBinding': handleKeyBinding,
  'ElectronBrowserView.handleLogin': handleLogin,
  'ElectronBrowserView.handlePageFaviconUpdated': handlePageFaviconUpdated,
  'ElectronBrowserView.handleTitleUpdated': handleTitleUpdated,
  'ElectronBrowserView.handleWillNavigate': handleWillNavigate,
  'ElectronBrowserView.handleWindowOpen': handleWindowOpen,
}
