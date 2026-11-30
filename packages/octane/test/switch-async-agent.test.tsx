/** @jsxImportSource octane */
import { createSwitchController } from "@ui-sdk/core/switch"
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test, vi } from "vitest"
import { createAgent } from "../src/agent"
import { Switch, SwitchThumb } from "../src/switch"

// React's Saving on Toggle example (`examples/components/switch/react/async.tsx`)
// in Octane, which has no examples until its docs phase. Keep the two in step.
const save = (_checked: boolean) =>
  new Promise((resolve) => setTimeout(resolve, 800))

function Example() {
  const [backups] = React.useState(() => createSwitchController())
  const [saving, setSaving] = React.useState(false)
  const pending = React.useRef(false)

  return (
    <label data-slot="label">
      Automatic backups
      <Switch
        controller={backups}
        aria-busy={saving}
        onCheckedChange={(next, details) => {
          if (details.reason === "imperative" && details.source !== "agent") {
            return
          }
          details.cancel()
          if (pending.current) {
            return
          }
          pending.current = true
          setSaving(true)
          console.log("Saving…")
          save(next).then(() => {
            pending.current = false
            backups.setChecked(next, { reason: "imperative" })
            setSaving(false)
            console.log(`Saved: ${next ? "on" : "off"}`)
          })
        }}
      >
        <SwitchThumb>
          {saving && <svg data-slot="spinner" aria-hidden="true" />}
        </SwitchThumb>
      </Switch>
    </label>
  )
}

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test("the Saving on Toggle example saves an agent's change before it shows", async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, "log").mockImplementation(() => {})
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root!.render(<Example />))
  const result = createAgent().act({
    steps: [{ ref: "Automatic backups", action: "setChecked", args: [true] }],
  })
  await act(() => vi.advanceTimersByTimeAsync(2000))
  expect((await result).ok).toBe(true)
  expect(log.mock.calls.map(([message]) => message)).toEqual([
    "Saving…",
    "Saved: on",
  ])
  expect(
    document.querySelector('[role="switch"]')!.getAttribute("aria-checked")
  ).toBe("true")
})
