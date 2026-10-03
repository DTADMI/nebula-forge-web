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
  },
};
