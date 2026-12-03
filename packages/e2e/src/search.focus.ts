import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.focus'

// Requires the search view and its input focus handling in the integrated editor.
export const skip = true

export const test: Test = async ({ expect, Locator, SideBar }) => {
  await SideBar.open('Search')
  const searchInput = Locator('.Search input')
  await expect(searchInput).toBeFocused()
}
