import * as AcceptLogin from '../AcceptLogin/AcceptLogin.ts'
import * as CancelLogin from '../CancelLogin/CancelLogin.ts'
import * as CapturePage from '../CapturePage/CapturePage.ts'
import * as ElectronWebContentsView from '../ElectronWebContentsView/ElectronWebContentsView.ts'
import * as Exit from '../Exit/Exit.ts'
import * as HandleExtensionMessagePort from '../HandleExtensionMessagePort/HandleExtensionMessagePort.ts'
import * as HandleLogin from '../HandleLogin/HandleLogin.ts'
import * as Initialize from '../Initialize/Initialize.ts'
import * as SetFallthroughKeyBindings from '../SetFallthroughKeyBindings/SetFallthroughKeyBindings.ts'
import * as SetZoomLevel from '../SetZoomLevel/SetZoomLevel.ts'
import * as ToggleDevTools from '../ToggleDevTools/ToggleDevTools.ts'

export const commandMap = {
  'ElectronBrowserView.handleAudioStateChanged': ElectronWebContentsView.handleAudioStateChanged,
  'ElectronBrowserView.handleBrowserViewDestroyed': ElectronWebContentsView.handleBrowserViewDestroyed,
  'ElectronBrowserView.handleContextMenu': ElectronWebContentsView.handleContextMenu,
  'ElectronBrowserView.handleDidNavigate': ElectronWebContentsView.handleDidNavigate,
  'ElectronBrowserView.handleKeyBinding': ElectronWebContentsView.handleKeyBinding,
  'ElectronBrowserView.handleLogin': HandleLogin.handleLogin,
  'ElectronBrowserView.handlePageFaviconUpdated': ElectronWebContentsView.handlePageFaviconUpdated,
  'ElectronBrowserView.handleTitleUpdated': ElectronWebContentsView.handleTitleUpdated,
  'ElectronBrowserView.handleWillNavigate': ElectronWebContentsView.handleWillNavigate,
  'ElectronBrowserView.handleWindowOpen': ElectronWebContentsView.handleWindowOpen,
  'ElectronWebContentsView.acceptLogin': AcceptLogin.acceptLogin,
  'ElectronWebContentsView.backward': ElectronWebContentsView.backward,
  'ElectronWebContentsView.cancelLogin': CancelLogin.cancelLogin,
  'ElectronWebContentsView.cancelNavigation': ElectronWebContentsView.cancelNavigation,
  'ElectronWebContentsView.capturePage': CapturePage.capturePage,
  'ElectronWebContentsView.copyImageAt': ElectronWebContentsView.copyImageAt,
  'ElectronWebContentsView.createWebContentsView': ElectronWebContentsView.createWebContentsView,
  'ElectronWebContentsView.detachForHotReload': ElectronWebContentsView.detachForHotReload,
  'ElectronWebContentsView.disposeWebContentsView': ElectronWebContentsView.disposeWebContentsView,
  'ElectronWebContentsView.focus': ElectronWebContentsView.focus,
  'ElectronWebContentsView.forward': ElectronWebContentsView.forward,
  'ElectronWebContentsView.getDomTree': ElectronWebContentsView.getDomTree,
  'ElectronWebContentsView.getStats': ElectronWebContentsView.getStats,
  'ElectronWebContentsView.handleAudioStateChanged': ElectronWebContentsView.handleAudioStateChanged,
  'ElectronWebContentsView.handleBrowserViewDestroyed': ElectronWebContentsView.handleBrowserViewDestroyed,
  'ElectronWebContentsView.handleContextMenu': ElectronWebContentsView.handleContextMenu,
  'ElectronWebContentsView.handleDidNavigate': ElectronWebContentsView.handleDidNavigate,
  'ElectronWebContentsView.handleKeyBinding': ElectronWebContentsView.handleKeyBinding,
  'ElectronWebContentsView.handleLogin': HandleLogin.handleLogin,
  'ElectronWebContentsView.handlePageFaviconUpdated': ElectronWebContentsView.handlePageFaviconUpdated,
  'ElectronWebContentsView.handleTitleUpdated': ElectronWebContentsView.handleTitleUpdated,
  'ElectronWebContentsView.handleWillNavigate': ElectronWebContentsView.handleWillNavigate,
  'ElectronWebContentsView.handleWindowOpen': ElectronWebContentsView.handleWindowOpen,
  'ElectronWebContentsView.hide': ElectronWebContentsView.hide,
  'ElectronWebContentsView.insertCss': ElectronWebContentsView.insertCss,
  'ElectronWebContentsView.insertJavaScript': ElectronWebContentsView.insertJavaScript,
  'ElectronWebContentsView.inspectElement': ElectronWebContentsView.inspectElement,
  'ElectronWebContentsView.navigate': ElectronWebContentsView.navigate,
  'ElectronWebContentsView.openDevtools': ElectronWebContentsView.openDevtools,
  'ElectronWebContentsView.passwords': ElectronWebContentsView.passwords,
  'ElectronWebContentsView.pressKey': ElectronWebContentsView.pressKey,
  'ElectronWebContentsView.reload': ElectronWebContentsView.reload,
  'ElectronWebContentsView.resizeWebContentsView': ElectronWebContentsView.resizeWebContentsView,
  'ElectronWebContentsView.setAudioMuted': ElectronWebContentsView.setAudioMuted,
  'ElectronWebContentsView.setFallthroughKeyBindings': SetFallthroughKeyBindings.setFallthroughKeyBindings,
  'ElectronWebContentsView.setIframeSrc': ElectronWebContentsView.setIframeSrc,
  'ElectronWebContentsView.setZoomLevel': SetZoomLevel.setZoomLevel,
  'ElectronWebContentsView.show': ElectronWebContentsView.show,
  'ElectronWebContentsView.toggleDevTools': ToggleDevTools.toggleDevTools,
  'Exit.exit': Exit.exit,
  'HandleExtensionMessagePort.handleExtensionMessagePort': HandleExtensionMessagePort.handleExtensionMessagePort,
  'Initialize.initialize': Initialize.initialize,
}
