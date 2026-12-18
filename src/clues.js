import { experiments, trailLetter, viewers } from "./investigations.js";
// Une consigne et trois aides par étape. Seule l’étape en cours est présentée.
export const pages = {
  5: [
    [
      "Les spectateurs",
      "Ouvre les billets sous les fauteuils. Échange deux spectateurs par glisser-déposer ou en deux clics, puis vérifie la rangée.",
      "Commence par le billet qui fixe une place exacte, puis repère les deux voisins inséparables.",
      "Le duo occupe deux places consécutives du même côté du milieu. Le hibou a besoin d’une place à droite.",
      "Réserve le centre au loup et la dernière place au pingouin. Le duo doit tenir à gauche, avec le lapin en premier.",
    ],
    [
      "Le dos des billets",
      "Les billets se retournent. Déchiffre chaque bande de couleur et inscris son nombre sous le billet.",
      "Regarde les deux essais du projectionniste. Quelle couleur laisse passer la lumière ?",
      "Dans chaque colonne, le bordeaux compte pour la valeur indiquée en haut. L’ivoire ne compte pas.",
      "Sur le premier billet, ignore les deux bouts. Additionne les trois valeurs du milieu. Deux billets identiques doivent donner le même nombre.",
    ],
    [
      "Le mot du projectionniste",
      "Retrouve une lettre par fauteuil. Tourne les molettes ou tape les lettres dans les fenêtres de la machine.",
      "Les nombres de tes billets sont maintenant des rangs dans un alphabet.",
      "Pars de A pour 1 et continue dans l’ordre des fauteuils. Un même rang donne la même lettre.",
      "Le premier nombre correspond à la lettre qui suit M. Le deuxième et le dernier donnent la même voyelle. Lis le mot de gauche à droite.",
    ],
  ],
  6: [
    [
      "La comparaison",
      "Choisis un objet, puis un plateau. Tu peux aussi faire glisser l’objet. Un clic sur un plateau sans sélection retire le dernier objet.",
      "Le carnet n’enregistre que les pesées exactes. Commence par comparer deux sortes de pâtisseries.",
      "Laisse un seul pain d’épices d’un côté. De l’autre, ajoute uniquement des biscuits, un par un.",
      "Si le premier biscuit est trop léger, garde-le et ajoutes-en un autre. Observe le fléau quand il revient à l’horizontale.",
    ],
    [
      "Les trois douceurs",
      "Choisis un objet et un plateau, ou fais-le glisser. Tu peux vider les plateaux entre les essais. Le carnet garde tes observations.",
      "Le deuxième essai compare un assortiment complet à un seul poids.",
      "Il faut exactement une douceur de chaque sorte sur le même plateau.",
      "Place le poids de neuf seul face au pain d’épices, au biscuit et à la canne. Le carnet notera l’équilibre.",
    ],
    [
      "Le dernier essai",
      "Choisis un objet et un plateau, ou fais-le glisser. Tu peux vider les plateaux sans perdre tes observations.",
      "Compare cet essai à celui qui utilisait le poids de neuf. Une douceur a disparu.",
      "Le pain d’épices reste avec la canne. Seul le poids doit se trouver sur l’autre plateau.",
      "Reprends la pesée des trois douceurs, enlève le biscuit et remplace le grand poids par le plus petit.",
    ],
    [
      "Le coffre à recettes",
      "Tes trois essais sont consignés. Règle les chiffres sous les pâtisseries gravées sur le coffre.",
      "Relis les deux pesées avec des poids. Qu’est-ce qui a changé dans l’assortiment ?",
      "La différence entre les deux poids de référence correspond à la douceur qui a disparu.",
      "Soustrais le petit poids du grand pour le biscuit. Double ce résultat pour le pain d’épices. Retire ensuite le pain d’épices du petit poids pour la canne. Suis les gravures.",
    ],
  ],
  11: [
    [
      "La lettre sans signature",
      "« Si tu veux trouver ma cache, découvre d’abord mon nom. J’ai laissé une énigme pour chacune de ses lettres. »",
      "Lis les quatre étiquettes de gauche à droite. Chacune donne une seule lettre.",
      "Pour les rangs, commence à A pour 1. Pour les deux voyelles, observe les majuscules.",
      "La première suit K et la dernière suit O. Entre elles, cherche le cercle fermé puis le fer à cheval ouvert vers le haut.",
    ],
    [
      "Le carnet naturaliste",
      "Compare les dessins du carnet aux quatre relevés dans la neige. Choisis la trace de l’animal qui a signé la lettre.",
      "Le même dessin peut être tourné. Regarde d’abord la silhouette du grand coussinet.",
      "Écarte les longues marques du lièvre et les petits doigts tout ronds sans griffes.",
      "Il reste deux traces griffues. Compare l’espace entre les doigts et la largeur du coussinet avec la page de l’animal identifié.",
    ],
    [
      "Les pistes du lac",
      "Clique sur les repères et les petits carrefours reliés. Suis la bonne piste, puis inspecte la cache.",
      "Lis la lettre jusqu’au bout. Un bon type d’empreinte peut aussi te mener sur le trajet du retour.",
      "Les doigts pointent dans le sens de la marche. Après le grand sapin, regarde les griffes avant de prendre un raccourci vers la lumière.",
      "Depuis la luge, passe par le carrefour le plus proche du sapin. Après l’arbre, emprunte l’autre carrefour du haut, puis cherche la lanterne et la pierre avant de traverser l’eau.",
    ],
  ],
};
export function phaseText(i, b) {
  return pages[i]?.[b.phase];
}
export function observations(b) {
  return experiments.map(({ task, result }, j) =>
    b.observed[j] ? "✓ " + result : task,
  );
}
export function investigationNote(i, b) {
  if (i === 6) return observations(b).join("\n");
  if (i === 5) {
    if (b.phase === 0)
      return (
        b.read
          .map((id) => viewers[id][0] + " · " + viewers[id][3])
          .join("\n") || "Cinq billets attendent sur les fauteuils."
      );
    if (b.phase === 1)
      return "Les positions valent 16, 8, 4, 2 et 1 de gauche à droite. Seules les cases bordeaux s’allument.";
    return b.values.every(Boolean)
      ? "Rangs à lire dans l’ordre des fauteuils · " + b.values.join(" · ")
      : "Séance terminée. Une étoile est apparue sur l’écran du cinéma.";
  }
  return b.phase === 0
    ? "Quatre lettres à déduire sur les étiquettes."
    : b.phase === 1
      ? "Compare les relevés au carnet naturaliste."
      : trailLetter;
}
