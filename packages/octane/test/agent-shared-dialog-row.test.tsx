/** @jsxImportSource octane */
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import {
  createDialogController,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../src/dialog"

Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
document.head.append(
  Object.assign(document.createElement("style"), {
    textContent: "[popover][data-open] { display: block !important }",
  })
)
Element.prototype.checkVisibility ??= function (this: Element) {
  for (let node: Element | null = this; node; node = node.parentElement) {
    if (getComputedStyle(node).display === "none") {
      return false
    }
  }
  return this.isConnected
}

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  document.body.replaceChildren()
})

const files = ["Report.pdf", "Assets.zip", "Roadmap.xlsx"]

function Files() {
  const [controller] = React.useState(() => createDialogController())
  return (
    <>
      <ul>
        {files.map((file) => (
          <li key={file}>
            {file}
            <DialogTrigger
              controller={controller}
              payload={file}
              aria-label={`Delete ${file}`}
            >
              Delete
            </DialogTrigger>
          </li>
        ))}
      </ul>
      <Dialog controller={controller}>
        <DialogContent>
          {(state) => (
            <>
              <DialogTitle>Delete {String(state.payload)}?</DialogTitle>
              <DialogClose>Cancel</DialogClose>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

test("a dialog the rows share is on the row it opened from, and on none while closed", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root!.render(<Files />))
  const agent = createAgent()
  const dialog = () =>
    agent.snapshot().find((component) => component.component === "dialog")
  expect(dialog()?.row).toBeUndefined()
  const trigger = document.querySelector<HTMLElement>(
    '[aria-label="Delete Assets.zip"]'
  )!
  await act(async () => trigger.click())
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  expect(dialog()).toMatchObject({ open: true, row: "Assets.zip" })
  const outcome = await agent.act({
    steps: [{ ref: "Report.pdf", action: "press", args: ["Cancel"] }],
  })
  expect(outcome.ok).toBe(false)
})
