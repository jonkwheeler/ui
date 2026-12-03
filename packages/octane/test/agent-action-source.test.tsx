/** @jsxImportSource octane */
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Command, CommandInput, CommandItem, CommandList } from "../src/command"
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

test("a menu item's onSelect and the Menu's onAction hear that an agent chose it", async () => {
  const sources: string[] = []
  await render(
    <Menu onAction={(_value, { source }) => void sources.push(source)}>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem
          value="archive"
          onSelect={(_event, { source }) => void sources.push(source)}
        >
          Archive
        </MenuItem>
      </MenuContent>
    </Menu>
  )
  const result = await createAgent().act({
    steps: [{ ref: "Actions", action: "press", args: ["Archive"] }],
  })
  expect(result.ok).toBe(true)
  expect(sources).toEqual(["agent", "agent"])
})

test("a command's onSelect and the Command's onAction hear that an agent ran it", async () => {
  const sources: string[] = []
  await render(
    <Command onAction={(_value, { source }) => void sources.push(source)}>
      <CommandInput aria-label="Search commands" />
      <CommandList>
        <CommandItem
          value="calendar"
          onSelect={(_event, { source }) => void sources.push(source)}
        >
          Calendar
        </CommandItem>
      </CommandList>
    </Command>
  )
  const result = await createAgent().act({
    steps: [{ ref: "Search commands", action: "run", args: ["Calendar"] }],
  })
  expect(result.ok).toBe(true)
  expect(sources).toEqual(["agent", "agent"])
})
