import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf8");

/**
 * Garde de la licence copyleft et de l'offre de source (AGPL-3.0, section 13).
 *
 * Pourquoi un test et pas une consigne : la licence vit dans un fichier que
 * personne ne relit, et l'offre de source vit dans une page que personne ne
 * surveille. Le jour ou le fichier disparait ou ou l'adresse change, rien ne le
 * dit. Ici, si.
 */
describe("licence et offre de source", () => {
  it("le fichier LICENSE porte le texte de l'AGPL version 3", () => {
    const text = read("LICENSE");
    expect(text).toContain("GNU AFFERO GENERAL PUBLIC LICENSE");
    expect(text).toContain("Version 3, 19 November 2007");
    expect(text.length).toBeGreaterThan(30000);
  });

  it("le paquet declare l'identifiant SPDX", () => {
    const pkg = JSON.parse(read("package.json")) as { license?: string };
    expect(pkg.license).toBe("AGPL-3.0-or-later");
  });

  it("le pied de page renvoie vers l'offre de source", () => {
    expect(read("components/layout/footer.tsx")).toContain('href: "/code"');
  });

  it("la page d'offre existe et explique la clause reseau", () => {
    const page = read("app/code/page.tsx");
    expect(page).toContain('t("code.licenceWhy")');
    expect(page).toContain("CONTACT_EMAIL");
  });

  it("l'offre de source renvoie a des miroirs publics verifiables", () => {
    const page = read("app/code/page.tsx");
    expect(page).toContain("https://github.com/DTADMI");
    expect(page).toContain("https://gitlab.com/tadmidarryl");
    // Un seul endroit pour les adresses : les deux depots en derivent.
    expect(page).toContain("MIRRORS.github");
    expect(page).toContain("MIRRORS.gitlab");
  });

  it("la copie du moteur herite de la licence de la source", () => {
    const manifest = JSON.parse(read("lib/souche/MANIFEST.json")) as { license?: string };
    expect(manifest.license).toBe("AGPL-3.0-or-later");
  });
});
