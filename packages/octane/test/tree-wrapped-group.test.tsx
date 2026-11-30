/** @jsxImportSource octane */
import * as React from "octane"
import { act, createRoot, type Root } from "octane"
import { afterEach, expect, test } from "vitest"
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "../src/tree"

Element.prototype.getAnimations ??= () => []

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function StyledGroup(props: React.ComponentProps<typeof TreeGroup>) {
  return <TreeGroup {...props} className="styled-group" />
}

async function render(expanded: string[], show = true) {
  root ??= createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () =>
    root!.render(
      <Tree aria-label="Files" defaultExpanded={expanded}>
        <TreeItem value="src">
          <TreeItemLabel>src</TreeItemLabel>
          {show && (
            <StyledGroup>
              <TreeItem value="index">
                <TreeItemLabel>index.ts</TreeItemLabel>
              </TreeItem>
            </StyledGroup>
          )}
        </TreeItem>
      </Tree>
    )
  )
  return document.querySelector('[role="treeitem"]')!
}

test("a group inside a component of your own makes its item a branch", async () => {
  expect((await render(["src"])).getAttribute("aria-expanded")).toBe("true")
})

test("a collapsed wrapped group makes its item a collapsed branch", async () => {
  const item = await render([])
  expect(item.getAttribute("aria-expanded")).toBe("false")
  expect(document.querySelectorAll('[role="treeitem"]')).toHaveLength(1)
})

test("an item whose wrapped group goes away is a leaf again", async () => {
  await render(["src"])
  const item = await render(["src"], false)
  expect(item.hasAttribute("aria-expanded")).toBe(false)
})
