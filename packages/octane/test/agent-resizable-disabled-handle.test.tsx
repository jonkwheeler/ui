/** @jsxImportSource octane */
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Resizable, ResizableHandle, ResizablePanel } from "../src/resizable"

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function run(disabled: boolean, action: string, value: unknown) {
  const layouts: number[][] = []
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () =>
    root!.render(
      <Resizable
        aria-label="Workspace"
        onLayoutChange={(layout) => layouts.push(layout)}
      >
        <ResizablePanel defaultSize={30} minSize={20} collapsible>
          Files
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" disabled={disabled} />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>
    )
  )
  let ok: boolean | undefined
  await act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Workspace", action, args: [value] }],
      })
    ).ok
  })
  return { ok, layouts }
}

test.each([
  ["setLayout", [60, 40]],
  ["collapse", 0],
])("an agent's %s leaves a disabled handle in place", async (action, value) => {
  expect(await run(true, action, value)).toEqual({ ok: false, layouts: [] })
})

test.each([
  ["setLayout", [60, 40]],
  ["collapse", 0],
])("an agent's %s still moves an enabled handle", async (action, value) => {
  expect((await run(false, action, value)).ok).toBe(true)
})
