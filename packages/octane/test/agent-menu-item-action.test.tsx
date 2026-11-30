/** @jsxImportSource octane */
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Button } from "../src/button"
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

const render = (element: React.ReactElement) => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  return act(async () => root!.render(element))
}

const later = (fails: boolean) => () =>
  new Promise((resolve, reject) =>
    setTimeout(
      () => (fails ? reject(new Error("Server said no")) : resolve(undefined)),
      200
    )
  )

const Actions = ({
  on,
  fails,
  button = false,
}: {
  on: "onSelect" | "onAction"
  fails: boolean
  button?: boolean
}) => (
  <Menu onAction={on === "onAction" ? later(fails) : undefined}>
    <MenuTrigger>Actions</MenuTrigger>
    <MenuContent>
      <MenuItem
        value="duplicate"
        render={button ? <Button /> : undefined}
        onSelect={on === "onSelect" ? later(fails) : undefined}
      >
        Duplicate
      </MenuItem>
    </MenuContent>
  </Menu>
)

const press = () =>
  createAgent().act({
    steps: [{ ref: "Actions", action: "press", args: ["Duplicate"] }],
  })

test.each(["onSelect", "onAction"] as const)(
  "pressing a menu item fails the step when its %s Promise rejects",
  async (on) => {
    await render(<Actions on={on} fails />)
    const result = await press()
    expect(result.ok).toBe(false)
    expect(result.error?.message).toMatch(/its action failed: Server said no/)
  }
)

test.each(["onSelect", "onAction"] as const)(
  "pressing a menu item waits for its %s Promise",
  async (on) => {
    await render(<Actions on={on} fails={false} />)
    const result = await press()
    expect(result.ok).toBe(true)
    expect(document.querySelector("[role=menu]")).toBeNull()
  }
)

test("pressing a menu item rendered as a Button fails the step when its action rejects", async () => {
  await render(<Actions on="onSelect" fails button />)
  const result = await press()
  expect(result.ok).toBe(false)
  expect(result.error?.message).toMatch(/its action failed: Server said no/)
})
