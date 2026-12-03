/** @jsxImportSource octane */
import { act, createRoot } from "octane"
import { expect, test, vi } from "vitest"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "../src/collapsible"

Element.prototype.getAnimations ??= () => []

test("a clicked trigger that isn't focused takes focus without a focus ring", () => {
  const root = createRoot(
    document.body.appendChild(document.createElement("div"))
  )
  act(() =>
    root.render(
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsiblePanel>More</CollapsiblePanel>
      </Collapsible>
    )
  )
  const trigger = document.querySelector("button")!
  const focus = vi.spyOn(trigger, "focus")
  act(() => trigger.click())
  expect(focus).toHaveBeenCalledWith({
    preventScroll: true,
    focusVisible: false,
  })
  act(() => root.unmount())
})
