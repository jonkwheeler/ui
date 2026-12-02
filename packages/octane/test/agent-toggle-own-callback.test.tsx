/** @jsxImportSource octane */
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Toggle, ToggleGroup } from "../src/toggle"

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function run(
  pressed: string[],
  action: string,
  value: unknown,
  heard: [string, boolean][] = []
) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () =>
    root!.render(
      <ToggleGroup multiple aria-label="Formats" defaultValue={pressed}>
        <Toggle
          value="bold"
          onPressedChange={(next, details) => {
            heard.push(["bold", next])
            details.cancel()
          }}
        >
          Bold
        </Toggle>
        <Toggle
          value="italic"
          onPressedChange={(next) => heard.push(["italic", next])}
        >
          Italic
        </Toggle>
      </ToggleGroup>
    )
  )
  let ok: boolean | undefined
  await act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Formats", action, args: [value] }],
      })
    ).ok
  })
  const on = [...document.querySelectorAll('[aria-pressed="true"]')].map(
    (button) => button.textContent
  )
  return { ok, pressed: on }
}

test.each([
  ["setValue", [], ["bold"]],
  ["setValue", ["bold"], []],
  ["toggle", "bold", []],
  ["toggle", "bold", ["bold"]],
])(
  "an agent's %s(%j) runs the toggle's own onPressedChange, which cancels it",
  async (action, value, pressed) => {
    const result = await run(pressed, action, value)
    expect(result.ok).toBe(false)
    expect(result.pressed).toEqual(pressed.length ? ["Bold"] : [])
  }
)

test("an agent's setValue tells each toggle it changes, and applies when none cancels", async () => {
  const heard: [string, boolean][] = []
  expect(await run(["bold"], "setValue", ["bold", "italic"], heard)).toEqual({
    ok: true,
    pressed: ["Bold", "Italic"],
  })
  expect(heard).toEqual([["italic", true]])
})
