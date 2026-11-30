/** @jsxImportSource octane */
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { createToggleGroupController, Toggle, ToggleGroup } from "../src/toggle"

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function render(view: React.ReactElement) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root!.render(view))
}

const pressed = () =>
  [...document.querySelectorAll('[aria-pressed="true"]')].map(
    (button) => button.textContent
  )

test("toggle presses no value that no toggle has", async () => {
  const controller = createToggleGroupController()
  await render(
    <ToggleGroup
      aria-label="Alignment"
      controller={controller}
      defaultValue={["start"]}
      deselectable={false}
    >
      <Toggle value="start">Start</Toggle>
      <Toggle value="end">End</Toggle>
    </ToggleGroup>
  )
  let changed: boolean | undefined
  await act(async () => void (changed = controller.toggle("nope")))
  expect(changed).toBe(false)
  expect(controller.getValue()).toEqual(["start"])
  expect(pressed()).toEqual(["Start"])
  await act(async () => void controller.toggle("end"))
  expect(pressed()).toEqual(["End"])
})

test("setValue keeps each value once", async () => {
  const controller = createToggleGroupController()
  await render(
    <ToggleGroup multiple aria-label="Formatting" controller={controller}>
      <Toggle value="bold">Bold</Toggle>
      <Toggle value="italic">Italic</Toggle>
    </ToggleGroup>
  )
  await act(
    async () => void controller.setValue(["italic", "bold", "italic", "bold"])
  )
  expect(controller.getValue()).toEqual(["bold", "italic"])
})
