/** @jsxImportSource octane */
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../src/menu"

Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let root: Root | undefined

afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

test("a hint without mod shows the Mac keys on a Mac", async () => {
  Object.defineProperty(navigator, "platform", {
    value: "MacIntel",
    configurable: true,
  })
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () =>
    root!.render(
      <Menu defaultOpen>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem value="delete" shortcut="Backspace">
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
    )
  )
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  expect(document.querySelector('[role="menuitem"]')!.textContent).toContain(
    "⌫"
  )
})
