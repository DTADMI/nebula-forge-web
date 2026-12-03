/**
 * Deux facons de faire tourner une simulation, et ce que chacune interdit.
 *
 * POURQUOI DEUX MODES ET PAS UN
 * « Regarder tourner et intervenir » et « lancer puis regarder » ne repondent pas a la meme
 * question. Le premier explore : on change la mutation, on accelere, on arrete, et le
 * resultat est NOTRE trajectoire. Le second demontre : on lance une execution, on la
 * laisse finir sans y toucher, et on regarde ce qui est arrive, avec la garantie qu'aucune
 * main n'est intervenue. Confondre les deux, c'est publier une trajectoire en la presentant
 * comme une experience.
 *
 * La difference n'est donc pas une commodite d'interface : c'est une difference de
 * VALIDITE. Un mode qui permet d'intervenir ne peut pas pretendre avoir observe une
 * evolution non guidee, et un mode qui l'interdit ne peut pas explorer.
 */
export type RunMode = "run-and-watch" | "run-then-watch";
export type RunPhase = "idle" | "running" | "finished" | "playback";
export type RunAction =
  | "start"
  | "pause"
  | "resume"
  | "step"
  | "set-speed"
  | "set-parameter"
  | "rewind"
  | "save-recording"
  | "play-recording";

export interface ActionVerdict {
  allowed: boolean;
  reason: string;
}

const DENY = (reason: string): ActionVerdict => ({ allowed: false, reason });

/**
 * Ce qu'on peut faire, selon le mode et la phase. Le refus est toujours NOMME : un bouton
 * grise sans raison est lu comme une panne, pas comme une regle.
 */
export function allowedAction(mode: RunMode, phase: RunPhase, action: RunAction): ActionVerdict {
  if (action === "rewind") {
    return DENY("le retour en arriere n'existe pas : l'etat n'est pas rejouable sans instantane");
  }

  if (mode === "run-and-watch") {
    switch (action) {
      case "start":
        return phase === "idle" ? { allowed: true, reason: "demarrer une execution guidee" } : DENY("une execution est deja en cours");
      case "pause":
        return phase === "running" ? { allowed: true, reason: "mettre en pause pour observer" } : DENY("rien a mettre en pause");
      case "resume":
        return phase === "running" ? DENY("elle tourne deja") : { allowed: true, reason: "reprendre" };
      case "step":
        return phase === "running" ? DENY("mettre en pause d'abord") : { allowed: true, reason: "avancer d'un pas" };
      case "set-speed":
        return { allowed: true, reason: "la vitesse change la frequence, pas le pas" };
      case "set-parameter":
        return DENY("changer un parametre en cours d'execution fait de la trajectoire une suite d'interventions : ce n'est plus une evolution non guidee, c'est un scenario");
      case "save-recording":
        return { allowed: true, reason: "enregistrer pour rejouer plus tard" };
      case "play-recording":
        return phase === "running" ? DENY("arreter l'execution avant de rejouer un enregistrement") : { allowed: true, reason: "rejouer un enregistrement" };
      default:
        return DENY("action inconnue");
    }
  }

  // run-then-watch : l'execution va au bout sans intervention, puis on regarde.
  switch (action) {
    case "start":
      return phase === "idle" ? { allowed: true, reason: "lancer une execution non guidee" } : DENY("une execution est deja en cours ou terminee");
    case "pause":
      return DENY("ce mode ne se met pas en pause : une pause serait une intervention, et l'execution doit aller au bout");
    case "resume":
      return DENY("rien a reprendre");
    case "step":
      return DENY("le pas a pas est une intervention : il appartient au mode guide");
    case "set-speed":
      return phase === "running" ? DENY("la vitesse d'execution n'est pas reglable : elle changerait le temps reel, donc la duree des evenements observes") : { allowed: true, reason: "la vitesse de LECTURE d'un enregistrement est libre" };
    case "set-parameter":
      return DENY("un parametre change entre deux executions, jamais pendant : sinon la comparaison entre executions n'a plus de sens");
    case "save-recording":
      return phase === "finished" ? { allowed: true, reason: "enregistrer le resultat" } : DENY("l'execution n'est pas terminee");
    case "play-recording":
      return phase === "finished" ? { allowed: true, reason: "regarder ce qui est arrive" } : DENY("il n'y a rien a rejouer avant la fin");
    default:
      return DENY("action inconnue");
  }
}

/** Ce qu'il faut enregistrer pour qu'une execution soit rejouable a l'identique. */
export interface RecordingRequirements {
  seed: boolean;
  config: boolean;
  interventions: boolean;
  version: boolean;
}

export function mustRecord(mode: RunMode): RecordingRequirements {
  const requirements: RecordingRequirements = { seed: true, config: true, interventions: mode === "run-and-watch", version: true };
  return requirements;
}
