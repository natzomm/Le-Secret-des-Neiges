import { emptyBoard } from "./investigations.js";
import { dateText, endCode, baseLights, wires, turn } from "./logic.js";
export const cfg = window.NOEL;
export const who = cfg.joueuse,
  from = cfg.signature;
export const first = dateText(cfg.rencontre),
  second = dateText(cfg.ensemble);
export const places = [
  "Place des Flocons",
  "Bibliothèque des souvenirs",
  "Cinéma des étoiles",
  "Boulangerie de Noël",
  "Atelier des lutins",
  "Lac gelé",
  "Forêt des souvenirs",
  "Chalet des cadeaux",
];
export const npcs = [
  "Noisette",
  "Roux",
  "Orion",
  "Basile",
  "Pistache",
  "Frimas",
  "Louve",
  "Le chalet",
];
export const faces = [15, 8, 10, 9, 11, 13, 12];
export const lines = [
  [
    "Un coup de vent et pouf, les quatre boules du sapin ont filé ! J’ai glissé mes devinettes dans ton carnet.",
    "Tu as retrouvé les boules ! Reste à ranger les lanternes au pied du sapin.",
    "Même le bonhomme de neige a les joues roses. Quel éclairage !",
  ],
  [
    "On a retrouvé un mot dans le calendrier du bureau. Deux noms sur la même liste de classe… Ça te dit quelque chose ?",
    "J’avais classé les livres par odeur. Apparemment, il y a une meilleure méthode.",
    "Un livre qui s’ouvre sur un tiroir secret, c’est tout de même un sacré rebondissement.",
  ],
  [
    "Le vent a déchiré notre tout premier billet. Les morceaux sont au guichet, entre deux grains de maïs.",
    "Cinq spectateurs, cinq billets et personne à sa place. J’ai pourtant numéroté les fauteuils !",
    "Une séance privée sous les étoiles. Le pop-corn est pour moi.",
  ],
  [
    "Je ne peux plus ouvrir mon coffre à recettes ! J’ai les poids des biscuits sur le bout de la langue. Littéralement.",
    "Le four est chaud. Ma recette est en morceaux, mais mes petites notes sont dans la cuisine.",
    "Une fournée parfaite. Tiens, j’ai trouvé cette pointe dorée dans la farine !",
  ],
  [
    "Toute la guirlande est en panne. Sur l’établi, chaque fil doit recevoir du courant.",
    "Les neuf ampoules de la machine sont liées. J’en touche une et les voisines s’en mêlent !",
    "Ça tourne ! Je vais enfin pouvoir finir ma machine à emballer les machines.",
  ],
  [
    "La glace porte jusqu’à l’îlot. Prends ton élan depuis la luge, je surveille la rive.",
    "Quelqu’un est passé par les rochers. Regarde bien la forme de ses pattes.",
    "J’ai promis de ne plus courir sur la glace. Marcher très vite, ça compte ?",
  ],
  [
    "Je t’attendais, " +
      who +
      ". Le renard, le cerf et moi avons perdu nos lanternes dans la tempête. Tu veux bien nous aider ?",
    "Il reste un vieux banc entre les sapins, un peu noirci. Va voir sous la latte. Je reste près de toi.",
    "Le bois garde des traces. Nous aussi. On peut rester ici encore un peu, si tu veux.",
  ],
];
export const decor = [
  [
    "La boîte aux lettres",
    "Je mange des enveloppes et je porte un bonnet de neige.",
    "Le bleu ouvre la marche.",
    "#297298",
  ],
  [
    "Le traîneau",
    "Je glisse sans patins à glace, avec deux grands skis de bois.",
    "La lanterne bordeaux suit immédiatement l’ivoire.",
    "#f2dfbe",
  ],
  [
    "Le bonhomme de neige",
    "Un nez à croquer, deux yeux de charbon.",
    "La verte ne touche jamais la bleue.",
    "#a02840",
  ],
  [
    "Les cadeaux",
    "Des nœuds sur la tête, des secrets sous le papier.",
    "Lis les lanternes de gauche à droite.",
    "#29725b",
  ],
];
export const kitchen = [
  "Le beurre et la farine se pèsent avant de se rencontrer.",
  "Après le mélange, laisse reposer la pâte avant de l’étaler.",
  "Découpe les étoiles dans la pâte étalée. Le glaçage fondrait au four !",
];
export const code = endCode(cfg);
export const cypher = "OH EDQF JDUGH XQ VRXYHQLU";
export const letter =
  "Mon cœur,\nLe " +
  second +
  ", notre histoire à deux a commencé. Notre banc a pris feu depuis. Heureusement, je n’avais pas besoin de lui pour me souvenir de cette date.\n" +
  from;
export const calendarNote =
  "Liste de rentrée • Lycée\n" +
  who +
  " et " +
  from +
  " sont dans la même classe. Premier lundi du mois, tout premier jour ensemble sur les bancs du lycée.";
export const ticketNote =
  "Première sortie au cinéma • " +
  cfg.film +
  "\nRang D · Place 6 · Les voisins du premier rang ont chacun un billet à te montrer.";
export const boxNote =
  "La recette de Basile est à l’abri. Mes pesées sont consignées dans le carnet.";
export const puzzles = [
  [
    "Les décorations disparues",
    "Accroche chaque boule de la sacoche à une branche du sapin.",
    "Quatre petites devinettes t’attendent dans le carnet, à la page de la place.",
    "Cherche un objet qui reçoit du courrier, un autre qui glisse et deux surprises dans la neige.",
    "Fouille la boîte, le traîneau, le bonhomme de neige et les cadeaux. Dépose ensuite les quatre boules sur le sapin.",
  ],
  [
    "Les quatre lanternes",
    "Échange les lanternes pour illuminer la place. Les quatre objets de la place ont livré leurs indices.",
    "Commence par le seul indice qui impose une position exacte.",
    "L’ivoire et le bordeaux forment une paire à garder dans cet ordre.",
    "Le bleu est à gauche. Le vert ne peut pas venir juste après, il reste donc deux places au centre pour la paire.",
  ],
  [
    "Le calendrier oublié",
    "Deux noms ont été soulignés sur une feuille glissée entre les pages. Marque la date de leur rencontre.",
    "La liste de classe contient un indice sur le jour de la semaine.",
    "Regarde la colonne des lundis du mois de rentrée.",
    "C’est la première case occupée de la colonne de gauche, tout en haut du mois.",
  ],
  [
    "Les livres désordonnés",
    "Échange les ouvrages sur l’étagère pour libérer le tiroir secret.",
    "Fais un bloc des deux livres qui doivent se toucher.",
    "Histoire et Cosmos se suivent, dans cet ordre. Atlas doit précéder les deux.",
    "Botanique précède Atlas, qui précède le duo Histoire et Cosmos. Il n’y a aucun espace libre.",
  ],
  [
    "Le billet déchiré",
    "Reconstitue le billet du guichet en échangeant les morceaux. Suis les déchirures et les orbites.",
    "Cherche les coins dorés et le haut du cadre.",
    "La grande planète se trouve à gauche. Le talon perforé se trouve à droite.",
    "Reconstitue le nom du cinéma en haut, puis le titre au centre et la rangée de petits caractères en bas.",
  ],
  ["La projection codée"],
  ["La balance des pâtisseries"],
  [
    "La recette des lutins",
    "Remets les sept gestes dans l’ordre. Les petits mots de la cuisine sont recopiés dans le carnet dès que tu les lis.",
    "On commence avec les ingrédients et on termine par le glaçage.",
    "Entre le mélange et la découpe, la pâte a besoin de repos et d’un rouleau.",
    "Pèse, mélange, laisse reposer puis étale. Les formes sont découpées avant la cuisson et décorées après.",
  ],
  [
    "Le circuit miniature",
    "Tourne les pièces. Le courant doit atteindre chaque fil et les quatre ampoules depuis la pile en haut à gauche.",
    "Les fils ne sortent pas du cadre. Un cul-de-sac doit toujours rejoindre le réseau.",
    "Les deux jonctions de gauche distribuent le courant vers le centre et vers le bas.",
    "Pars vers la droite puis descends en colonne 2. La jonction centrale relie gauche, droite et bas. La jonction de la quatrième rangée relie aussi gauche, droite et bas.",
  ],
  [
    "Les lumières capricieuses",
    "Allume les neuf ampoules. Chaque pression inverse aussi les voisines horizontales et verticales.",
    "Deux pressions sur la même lampe s’annulent. L’ordre ne change rien.",
    "Après réinitialisation, touche les deux coins du haut. Pour corriger une lampe éteinte, appuie juste en dessous.",
    "Après les coins du haut, appuie à gauche et au milieu de la deuxième rangée. Termine au centre et à droite de la dernière.",
  ],
  [
    "Le labyrinthe de glace",
    "Glisse jusqu’à l’îlot étoilé. Seuls les rochers, la rive ou l’îlot peuvent t’arrêter.",
    "Observe les lignes qui traversent l’étoile. Pour tourner, il faut d’abord s’arrêter.",
    "Les flèches indiquent la direction, même si tu traverses plusieurs cases. Essaie de remonter le chemin depuis l’étoile.",
    "",
  ],
  ["Les empreintes mystérieuses"],
  [
    "Les gardiens du bois",
    "Fais glisser chaque lanterne jusque sous son gardien. Chacun en possède une différente.",
    "Commence par le gardien qui exclut deux couleurs.",
    "Il ne reste que le bordeaux pour le loup. Regarde maintenant ce que refuse le renard.",
    "Le renard refuse le vert et le bordeaux est pris. La dernière couleur revient au cerf.",
  ],
  [
    "Le banc des souvenirs",
    "Sous une latte un peu roussie, deux alphabets tournent l’un dans l’autre. Aligne les lettres pour lire le message.",
    "La même distance sépare chaque lettre codée de sa lettre d’origine.",
    "Le premier mot comporte deux lettres. Essaie de faire apparaître « LE ».",
    "Sur la roue, le O extérieur doit faire face au L intérieur. Recule de trois lettres.",
  ],
  [
    "La dernière serrure",
    "« Additionne les jours de nos deux commencements. Puis calcule l’écart entre leurs mois. Chaque résultat possède deux chiffres. »",
    "Les deux dates du carnet viennent de la liste de classe et de la lettre du banc.",
    "Additionne les numéros des jours. Pour les mois, retire le plus petit numéro du plus grand.",
    "Le premier nombre est la somme des deux jours. Pour le second, soustrais les mois et ajoute un zéro devant si nécessaire. Ignore les années.",
  ],
];
export function freshBoards() {
  return [
    [],
    [3, 2, 0, 1],
    0,
    [3, 0, 2, 1],
    [5, 7, 3, 8, 0, 1, 6, 2, 4],
    emptyBoard(5),
    emptyBoard(6),
    [3, 6, 5, 0, 2, 4, 1],
    wires().map((m, i) => {
      for (let k = 0; k < (i * 7 + 1) % 4; k++) m = turn(m);
      return m;
    }),
    baseLights.slice(),
    72,
    emptyBoard(11),
    [1, 2, 0],
    0,
    [0, 0, 0, 0],
  ];
}
