/** @jsxImportSource octane */
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { Dialog, DialogContent, DialogTitle } from "../src/dialog"

Element.prototype.getAnimations ??= () => []

let root: Root | undefined
let shown: string[] = []
const { showPopover, hidePopover } = HTMLElement.prototype
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  shown = []
  HTMLElement.prototype.showPopover = showPopover
  HTMLElement.prototype.hidePopover = hidePopover
  document.body.replaceChildren()
})

const portalRoot = () =>
  document.getElementById("portal-root") ??
  document.body.appendChild(
    Object.assign(document.createElement("div"), { id: "portal-root" })
  )

for (const [name, where] of [
  ["the nested one renders", { nested: true }],
  ["the parent renders", { parent: true }],
  ["both render", { nested: true, parent: true }],
] as const) {
  test(`a nested dialog without a trigger mounted open with its parent stacks above it when ${name} into a container`, async () => {
    HTMLElement.prototype.showPopover = function (this: HTMLElement) {
      shown.push(this.textContent ?? "")
    }
    HTMLElement.prototype.hidePopover = function () {}
    const parentContainer = "parent" in where ? portalRoot() : undefined
    const nestedContainer = "nested" in where ? document.body : undefined
    root = createRoot(document.body.appendChild(document.createElement("div")))
    await act(async () =>
      root!.render(
        <Dialog defaultOpen container={parentContainer}>
          <DialogContent>
            <DialogTitle>Parent</DialogTitle>
            <Dialog defaultOpen container={nestedContainer}>
              <DialogContent>
                <DialogTitle>Nested</DialogTitle>
              </DialogContent>
            </Dialog>
          </DialogContent>
        </Dialog>
      )
    )
    expect(shown.at(-1)).toBe("Nested")
  })
}
