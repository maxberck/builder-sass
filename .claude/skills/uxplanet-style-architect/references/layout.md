# Spatial thesis and layout checks

Adapted from `impeccable` `reference/layout.md` (pbakaus/impeccable, Apache-2.0). Read it before §0 of `uxplanet-style-architect`, or before Passe 1 of `saas-landing-director`. The repo gates win on any conflict (`variants.test.ts`, `restaurants.test.ts`).

## Visitor mode
- **Persuade / Experience** (restaurant homes, landings): composition may be asymmetric, fluid or deliberately disruptive when the chosen world earns it.
- **Operate / Read** (dashboards, editor, docs): predictable structure, stable density and linear navigation are themselves affordances.

## Set the spatial thesis (before choosing blocks or JSX)
Name, in a few lines:
1. the primary reading or task path;
2. what belongs together and what must separate;
3. which element leads and which supports (squint test: with detail blurred, primary, secondary and major groups still read in order);
4. the density and spacing rhythm;
5. how the structure changes at 390, 768 and 1440, with long content and with keyboard focus.

Then pick the simplest structure that expresses those relationships.

## Apply
- Group by meaning: proximity before containers or decoration. A box that only compensates for weak spacing is removed.
- Rhythm comes from contrast between tight and generous intervals on a 4-unit scale, never one gap repeated everywhere.
- Hierarchy follows the product's priority, not the framework default.
- Responsive behaviour is structural: reorder, collapse, reflow or reveal by what stays important at that size, instead of stacking every section into the same full-width column.
- Repeated cards or columns are used only for genuinely equivalent items.
- Use `gap` for sibling rhythm; keep touch targets ≥ 44×44 even when the visible mark is small.
- Depth only when it clarifies state or hierarchy. Variation is not a goal: break repetition only when content or priority changes.

## Verify (answer each with a render or a source line, not a bare "yes")
- The squint test still reveals primary, secondary and the major groups.
- The reading and task path holds at every viewport.
- Related content groups naturally; unrelated content does not blur together.
- Density matches use frequency and content complexity.
- Long text, empty states, zoom and dynamic content do not break the structure.
- Keyboard and screen-reader order agree with the visual order.
