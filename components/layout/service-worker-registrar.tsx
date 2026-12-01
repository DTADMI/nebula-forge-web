"use client";

import { useEffect } from "react";

/**
 * Enregistre le service worker (installabilite et hors ligne, cf. `public/sw.js`).
 *
 * En developpement, l'enregistrement est refuse : un cache de `_next/static`
 * pendant le developpement sert des morceaux perimes et fait chercher un defaut
 * qui n'existe pas. Le refus est ecrit ici plutot que decouvert plus tard.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Un navigateur qui refuse le service worker n'empeche pas le site de
      // fonctionner : l'echec est silencieux pour la personne, jamais masque
      // pour le developpeur (il apparait dans la console du navigateur).
    });
  }, []);

  return null;
}
