import { defaultSchema, type Schema } from "hast-util-sanitize";

/**
 * Extends the GitHub-derived sanitize schema so the NFW depth blocks survive
 * sanitisation: `details`, `summary` and `nav` are already allowed as tags,
 * but their `className` is not, and neither is `nav` itself. See
 * `docs/technical/blog-depth-and-linking.md`.
 */
export const blogSanitizeSchema: Schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "nav"],
  attributes: {
    ...defaultSchema.attributes,
    details: [...(defaultSchema.attributes?.details ?? []), ["className", "blog-deepdive"]],
    summary: [
      ...(defaultSchema.attributes?.summary ?? []),
      ["className", "blog-deepdive-summary"],
    ],
    nav: [["className", "blog-more"], "ariaLabel"],
    // Glossary links carry their definition as a tooltip (see
    // `lib/blog-glossary-remark.ts`): the sanitizer must keep both, otherwise
    // the link renders but the definition disappears.
    a: [
      // Drop the default restricted `className` rule (it only allows the
      // footnote class); our glossary links need their own class.
      ...(defaultSchema.attributes?.a ?? []).filter(
        (attribute) => !(Array.isArray(attribute) && attribute[0] === "className")
      ),
      "className",
      "data-tooltip",
    ],
  },
};
