import { readFileSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ResponsiveTable } from "@/components/ui/responsive-table";

function render(rows: Array<[string, string]>) {
  return renderToStaticMarkup(
    <ResponsiveTable label="Les partis en un tableau">
      <thead>
        <tr>
          <th>Parti</th>
          <th>Base principale</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([parti, base]) => (
          <tr key={parti}>
            <td>{parti}</td>
            <td>{base}</td>
          </tr>
        ))}
      </tbody>
    </ResponsiveTable>,
  );
}

describe("ResponsiveTable (blog)", () => {
  it("marks a one-token label so it never breaks inside the word", () => {
    const html = render([["PLC", "Centre, banlieues, professionnels"]]);
    expect(html).toContain('class="blog-table-nowrap"');
    // The long description keeps wrapping normally.
    expect(html).toContain("Centre, banlieues, professionnels");
  });

  it("does not mark a phrase as nowrap", () => {
    const html = render([["Parti libéral du Canada", "Centre"]]);
    const cell = html.match(/<td[^>]*>Parti libéral du Canada<\/td>/)?.[0] ?? "";
    expect(cell).not.toContain("blog-table-nowrap");
  });

  it("keeps the column header as a visible label inside the stacked card", () => {
    const html = render([["NPD", "Syndiqués"]]);
    expect(html).toContain('class="blog-table-card-label"');
    expect(html).toContain(">Parti</span>");
    expect(html).toContain(">Base principale</span>");
  });
});

describe("prose CSS", () => {
  it("never forces a break inside a word with overflow-wrap: anywhere", () => {
    const css = readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");
    // `anywhere` lowers the min-content width to one character: it is what
    // turned "Parti" into "Par ti" and "PLC" into "PL C" in a table cell.
    expect(css).not.toContain("overflow-wrap: anywhere");
  });
});
