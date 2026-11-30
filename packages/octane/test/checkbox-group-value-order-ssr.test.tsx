/** @jsxImportSource octane */
import { renderToString } from "octane/server"
import { expect, test } from "vitest"
import { CheckboxGroup } from "../src/checkbox"

test("a group given `allValues` renders its value in that order on the server", () => {
  const { html } = renderToString(
    <CheckboxGroup
      aria-label="Letters"
      allValues={["a", "b"]}
      value={["b", "a"]}
      onValueChange={() => {}}
      render={(props, state) => (
        <div {...props} data-value={state.value.join(" ")} />
      )}
    />
  )
  expect(html).toContain('data-value="a b"')
})
