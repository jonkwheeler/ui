/** @jsxImportSource octane */
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"

Element.prototype.getAnimations ??= () => []

let root: Root | undefined
let shown: string[] = []
const { showPopover } = HTMLElement.prototype
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  shown = []
  HTMLElement.prototype.showPopover = showPopover
  document.body.replaceChildren()
})

function nest(depth: number, level = 0): React.ReactElement | string {
  if (level === depth) {
    return "Leaf"
  }
  return (
    <Popover defaultOpen modal={false}>
      <PopoverTrigger>Level {level}</PopoverTrigger>
      <PopoverContent aria-label={`Level ${level}`}>
        {nest(depth, level + 1)}
      </PopoverContent>
    </Popover>
  )
}

test("nested popovers mounted open together stack in order without showing again per ancestor", async () => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    const label = this.getAttribute("aria-label")
    if (label) {
      shown.push(label)
    }
  }
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root!.render(nest(8)))
  expect(shown).toHaveLength(36)
  const last = (label: string) => shown.lastIndexOf(label)
  const order = Array.from({ length: 8 }, (_, level) => last(`Level ${level}`))
  expect(order).toEqual([...order].sort((a, b) => a - b))
})
