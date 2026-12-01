# Driving the Puck editor with Playwright

- Field ids are `<blockId>_<type>_<prop>` (`#volute-contact-Footer-3_text_note`, `_select_layout`, `_select_tone`).
- select option values are JSON (`selectOption('{"value":"balloon"}')`).
- the outline buttons in the left panel (`getByRole('button', { name: 'ContactForm', exact: true })`) select a block.
- the canvas is `frameLocator('iframe')` with `[data-puck-component]` wrappers.
- in-canvas item buttons need `click({ force: true })`.
