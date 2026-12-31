# DSA Mastery Guide

## Notebook code style

For Python notebooks and DSA teaching examples, use top-level helpers and short public wrappers. Pass state through parameters or return values. Keep recursive helpers outside the wrapper.

Use blank lines between base cases, recursive calls, validation checks, calculations, and returns. Give computed values names such as `height`, `through_node`, and `diameter` before returning them. Write independent early exits as separate checks, especially sentinel checks and the height-gap check.

For tree problems, use `height_balance(node)` for the height-or-`-1` helper and `is_balanced(root)` for the boolean result. Name the tuple variant `height_and_balance(node)` so both APIs can coexist. Use `height_and_diameter(node)` for the `(height, diameter)` pair and `diameter_of_tree(root)` for the diameter alone.

Keep examples and assertions aligned with the code. Run every code cell from a fresh namespace after a notebook refactor.
