/**
 * Telechargement d'un fichier produit DANS l'onglet.
 *
 * Rien ne part sur le reseau : l'objet est garde en memoire, propose au
 * telechargement, puis libere. Deux surfaces s'en servent (l'export de la
 * cartographie et l'image du laboratoire), donc il vit ici plutot que dans
 * l'une des deux.
 */
export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Decode une adresse `data:` en octets, pour repasser par `downloadBlob`. */
export function dataUrlToBlob(dataUrl: string, mime: string): Blob {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mime });
}
