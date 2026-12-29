/**
 * SUPPLÉMENT NON OFFICIEL ET TEMPORAIRE : « Mondes de Légendes » (V1.0, par Noodle).
 *
 * Tout ce qui est propre au supplément vit ici (peuples, héros, créatures,
 * coûts, règles de composition, textes FR/EN). Le reste de l'app ne fait que
 * l'appeler. Pour le masquer ou le supprimer : voir « Mondes de Légendes »
 * dans CLAUDE.md.
 *
 * Les identifiants d'équipement réutilisent volontairement ceux du jeu de base
 * (mel_base = Lame elfique chez les Elfes, spec_horse = Vargr chez les Orques…) :
 * les règles de combinaison, le quota de cavalerie et le nommage automatique
 * des unités fonctionnent ainsi sans cas particulier.
 */
import {
  Activity, Bird, Bug, Crosshair, Crown, Flag, Flame, FlameKindling, Gem, Ghost, Megaphone,
  Medal, Mountain, PawPrint, Shield, ShieldPlus, Skull, Sparkles, Star, Swords, Sword,
  TreeDeciduous, User, WandSparkles, Zap,
} from "lucide-react";
import type { ArmyUnit, Equipment, EquipmentType, Faction, UnitCosts } from "./gameData";

/** `false` : le supplément n'est plus proposé, mais les listes déjà enregistrées restent lisibles. */
export const LEGENDS_ENABLED = true;

export type LegendRole = `leg_${string}`;

/** Points de vie, attaques, héroïsme, volonté, destin (+ armure naturelle des créatures). */
export interface LegendProfile {
  pv: number;
  att: number;
  h: number;
  v: number;
  d: number;
  arm?: "PP" | "PC";
}

type LegendUnit = Faction["units"][number];

// ---------------------------------------------------------------------------
// Unités
// ---------------------------------------------------------------------------

const unit = (
  id: LegendRole,
  name: string,
  icon: any,
  [pv, att, h, v, d]: [number, number, number, number, number],
  baseCost: number,
  arm?: "PP" | "PC"
): LegendUnit => ({ id, name, icon, baseCost, profile: { pv, att, h, v, d, ...(arm ? { arm } : {}) } });

type Stats = [number, number, number, number, number];
const captain = (s: Stats, cost: number) => unit("leg_captain", "Capitaine", Medal, s, cost);
const renowned = (s: Stats, cost: number) => unit("leg_renowned", "Héros renommé", Star, s, cost);
const legendary = (s: Stats, cost: number) => unit("leg_legendary", "Héros légendaire", Swords, s, cost);
const mage = (s: Stats, cost: number) => unit("leg_mage", "Magicien", WandSparkles, s, cost);

/** Profils donnés en exemple par le supplément, communs à tous les peuples. */
const specialHeroes: LegendUnit[] = [
  unit("leg_bearer", "Porteur", Gem, [2, 1, 1, 3, 1], 100),
  unit("leg_grey_mage", "Mage gris", Sparkles, [3, 2, 3, 6, 2], 330),
];

const creatures: LegendUnit[] = [
  unit("leg_c_spider", "Araignée", Bug, [1, 2, 0, 0, 0], 20, "PP"),
  unit("leg_c_spider_mother", "Mère araignée", Bug, [3, 2, 0, 1, 1], 60, "PC"),
  unit("leg_c_shadow", "Ombre grise", Ghost, [3, 2, 0, 2, 1], 90, "PP"),
  unit("leg_c_troll", "Troll", Mountain, [3, 2, 0, 0, 1], 50, "PC"),
  unit("leg_c_fire_demon", "Démon de feu", FlameKindling, [8, 4, 0, 4, 3], 240, "PC"),
  unit("leg_c_tree", "Arbre vénérable", TreeDeciduous, [4, 3, 2, 2, 0], 120, "PC"),
  unit("leg_c_eagle", "Grand aigle", Bird, [3, 3, 2, 3, 1], 150, "PP"),
  unit("leg_c_dragon", "Dragon", Flame, [10, 4, 4, 6, 3], 420, "PC"),
];

export const isLegendCreature = (roleId: string) => roleId.startsWith("leg_c_");
export const isLegendHero = (roleId: string) => roleId.startsWith("leg_") && !isLegendCreature(roleId);
/** Unités rangées à part dans le recrutement : à convenir entre joueurs. */
export const isLegendExtra = (roleId: string) =>
  isLegendCreature(roleId) || specialHeroes.some((u) => u.id === roleId);

// ---------------------------------------------------------------------------
// Équipement
// ---------------------------------------------------------------------------

export const LEGEND_CHIEF_ID = "leg_chief";
const KING_SWORD_ID = "leg_king_sword";
const NAMED_ITEM_IDS = [KING_SWORD_ID, "leg_cursed_blade", "leg_crystal_ball"];

type Who = "troops" | "heroes" | "creatures" | "all";
interface Item { id: string; name: string; type: EquipmentType; icon: any; cost: number; who: Who }

const item = (
  type: EquipmentType, id: string, name: string, icon: any, cost: number, who: Who = "troops"
): Item => ({ id, name, type, icon, cost, who });

const protection = (id: string, name: string, cost: number) =>
  item("protection", id, name, id === "prot_none" ? User : Shield, cost);
const melee = (id: string, name: string, cost: number) => item("melee", id, name, Sword, cost);
const ranged = (id: string, name: string, cost: number) => item("ranged", id, name, Crosshair, cost);
const banner = (cost: number) => item("special", "spec_banner", "Bannière", Flag, cost);
const horn = (cost: number) => item("special", "spec_horn", "Cor de guerre", Megaphone, cost);
const mount = (name: string, cost: number) =>
  item("special", "spec_horse", name, name === "Vargr" ? PawPrint : Activity, cost);

const noProtection = protection("prot_none", "Sans protection", 0);
const improvised = item("melee", "mel_imp", "Arme improvisée", Skull, 0, "all");
const noRanged = item("ranged", "ran_none", "Aucune", Crosshair, 0);
const mithril = item("special", "leg_mithril", "Armure de mithril", ShieldPlus, 50);

const chief = item("special", LEGEND_CHIEF_ID, "Chef de la bande", Crown, 0, "heroes");

/** Objets accessibles à tous les peuples, ajoutés après leur propre arsenal. */
const commonItems: Item[] = [
  item("melee", KING_SWORD_ID, "Épée du roi (arme nommée)", Crown, 40, "heroes"),
  item("melee", "leg_cursed_blade", "Lame maudite (arme nommée)", Sword, 30, "heroes"),
  item("special", "leg_crystal_ball", "Boule de cristal (arme nommée)", Sparkles, 20, "heroes"),
  item("special", "leg_poison", "Arme empoisonnée", Zap, 10),
  item("special", "leg_fire", "Arme enflammée", Flame, 50),
  item("special", "leg_claws", "Crocs, griffes et serres", PawPrint, 10, "creatures"),
  item("special", "leg_sting", "Dard empoisonné", Zap, 15, "creatures"),
  item("special", "leg_tail", "Fouet ou queue", Activity, 30, "creatures"),
  item("special", "leg_fire_breath", "Souffle de feu (tir)", Flame, 80, "creatures"),
  item("special", "leg_web", "Toile (tir)", Bug, 10, "creatures"),
];

const allows = (who: Who, roleId: string) => {
  if (who === "all") return true;
  if (who === "creatures") return isLegendCreature(roleId);
  if (who === "heroes") return isLegendHero(roleId);
  return !isLegendCreature(roleId);
};

// ---------------------------------------------------------------------------
// Peuples
// ---------------------------------------------------------------------------

const SUFFIX = "(Mondes de Légendes)";

const people = (
  id: string, name: string, warriorCost: number, heroes: LegendUnit[], arsenal: Item[], specialRules: string[]
): Faction => {
  const units: LegendUnit[] = [
    { id: "warrior", name: "Guerrier", baseCost: warriorCost, icon: User },
    // Un chef qui n'est pas un héros coûte 30 po, quel que soit le peuple.
    { id: "warlord", name: "Chef", baseCost: 30, icon: Crown },
    ...heroes,
    ...specialHeroes,
    ...creatures,
  ];
  const items = [chief, ...arsenal, ...(arsenal.some((i) => i.id === mithril.id) ? [] : [mithril]), ...commonItems];
  const availableEquipment: Equipment[] = items.map(({ cost, who, ...rest }) => ({
    ...rest,
    // `null` explicite = option masquée pour ce rôle.
    costs: Object.fromEntries(units.map((u) => [u.id, allows(who, u.id) ? cost : null])) as unknown as UnitCosts,
  }));
  return { id, name: `${name} ${SUFFIX}`, supplement: "legendes", units, availableEquipment, specialRules };
};

export const legendsFactions: Faction[] = [
  people("leg_elves", "Elfes", 15,
    [captain([2, 1, 2, 1, 1], 70), renowned([2, 2, 3, 2, 2], 140), legendary([3, 3, 4, 3, 3], 240), mage([2, 1, 2, 6, 2], 280)],
    [
      noProtection, protection("prot_armor", "Armure", 5), protection("prot_shield", "Bouclier", 5),
      improvised, melee("mel_spear", "Lance", 5), melee("mel_base", "Lame elfique", 20),
      noRanged, ranged("ran_bow", "Arc elfique", 40),
      mount("Cheval", 30), banner(50), horn(25),
    ],
    [
      "Grâce elfique : ignorent les malus de mouvement des terrains difficiles (hors obstacles infranchissables).",
      "Tireurs chevronnés : un Elfe qui tire deux flèches peut viser deux cibles différentes.",
      "Sens aiguisés : ignorent les malus de tir dus à la nuit et au brouillard.",
    ]),
  people("leg_men", "Hommes", 10,
    [captain([2, 1, 2, 1, 1], 70), renowned([2, 2, 3, 2, 2], 140), legendary([3, 3, 4, 3, 3], 240), mage([2, 1, 2, 4, 2], 180)],
    [
      noProtection, protection("prot_armor", "Armure", 5), protection("prot_shield", "Bouclier", 5),
      improvised, melee("mel_spear", "Lance", 5), melee("mel_base", "Arme de base", 10),
      noRanged, ranged("ran_bow", "Arc", 20),
      mount("Cheval", 30), banner(50), horn(25),
    ],
    [
      "Déterminés : à 3\" ou moins d'un héros allié, relancent leurs tests de Courage ratés.",
      "Adaptabilité : après le déploiement des deux camps, jusqu'à trois Hommes peuvent être redéployés dans leur zone.",
    ]),
  people("leg_dwarves", "Nains", 10,
    [captain([2, 1, 2, 1, 1], 70), renowned([3, 3, 2, 1, 1], 100), legendary([4, 3, 3, 2, 2], 170)],
    [
      noProtection, protection("prot_armor", "Armure naine", 15), protection("prot_shield", "Bouclier", 10),
      improvised, melee("mel_base", "Arme de base", 10), melee("mel_axe", "Arme à deux mains", 15),
      noRanged, ranged("ran_bow", "Arc", 20),
      { ...mithril, cost: 80 }, banner(50), horn(0),
    ],
    [
      "Solides : sur 4+, un Nain ignore un effet qui devrait le repousser ou le projeter.",
      "Durs au mal : +2 en défense contre les blessures empoisonnées.",
      "Courtes jambes : distance de mouvement réduite de 2\".",
    ]),
  people("leg_orcs", "Orques", 10,
    [captain([2, 1, 1, 1, 1], 50), renowned([3, 2, 2, 1, 2], 90), legendary([4, 3, 3, 2, 3], 180), mage([2, 2, 1, 3, 1], 110)],
    [
      noProtection, protection("prot_armor", "Armure", 5), protection("prot_shield", "Bouclier orque", 0),
      improvised, melee("mel_spear", "Lance", 5), melee("mel_base", "Arme de base", 10), melee("mel_axe", "Arme à deux mains", 20),
      noRanged, ranged("ran_bow", "Arc orque", 10),
      mount("Vargr", 40), banner(50), horn(10),
    ],
    [
      "Multiples : trois Orques au contact du même ennemi ont tous +1 pour toucher (non cumulable).",
      "Crainte du jour : -1 aux tests de Courage et de moral en plein jour.",
      "Bouclier orque : purement décoratif, il n'offre aucune protection et ne permet pas de mur de boucliers.",
    ]),
  people("leg_goblins", "Gobelins", 5,
    [captain([2, 1, 1, 0, 1], 50), renowned([2, 2, 2, 1, 1], 80), legendary([3, 3, 2, 1, 2], 120), mage([2, 1, 2, 3, 1], 120)],
    [
      noProtection, protection("prot_armor", "Armure", 5), protection("prot_shield", "Bouclier orque", 0),
      improvised, melee("mel_spear", "Lance", 5), melee("mel_base", "Arme de base", 10),
      noRanged, ranged("ran_bow", "Arc orque", 10),
      mount("Vargr", 60), banner(50), horn(10),
    ],
    [
      "Grimpeurs : +2 aux jets d'escalade et de saut.",
      "Habitants des profondeurs : ignorent les malus liés à la nuit.",
      "Courtes jambes : distance de mouvement réduite de 2\".",
      "Faufilement : peuvent traverser les autres Gobelins alliés pendant leur mouvement.",
      "Combattants médiocres : -2 à tous leurs jets pour toucher, au tir comme au corps à corps.",
    ]),
  people("leg_halflings", "Halfelins", 5,
    [captain([2, 1, 1, 1, 1], 50), renowned([2, 1, 2, 2, 1], 90), legendary([2, 2, 3, 3, 2], 170)],
    [
      noProtection,
      improvised, melee("mel_base", "Arme de base", 10),
      // Tout Halfelin a toujours sa fronde : elle prend la place de « Aucune »
      // et ne compte donc pas dans le quota de tireurs.
      { ...noRanged, name: "Fronde de halfelin" }, ranged("ran_bow", "Arc court", 15),
      mount("Poney", 40), banner(30), horn(10),
    ],
    [
      "Petite taille : -1 pour toucher un Halfelin derrière un obstacle ; distance de mouvement réduite de 3\".",
      "Forte volonté : sur un 6, un Halfelin ignore un sort ennemi.",
      "Frondeur : tous possèdent une fronde de poche, même avec une autre arme.",
      "Faibles : -2 pour toucher au corps à corps.",
    ]),
  people("leg_tanarukks", "Tanarukks", 10,
    [captain([2, 2, 1, 0, 1], 50), renowned([2, 3, 2, 0, 1], 80), legendary([3, 3, 3, 1, 2], 120),
      unit("leg_berserker", "Berserker", Skull, [2, 2, 0, 0, 0], 50)],
    [
      noProtection, protection("prot_armor", "Armure", 5), protection("prot_shield", "Bouclier", 5),
      improvised, melee("mel_spear", "Pique", 5), melee("mel_base", "Arme de base", 10), melee("mel_axe", "Arme à deux mains", 20),
      noRanged, ranged("ran_bow", "Arc", 20), ranged("ran_xbow", "Arbalète", 30),
      banner(50), horn(30),
    ],
    [
      "Insensibles : ignorent les tests de Courage et de moral.",
      "Berserkers : ces héros relancent leurs jets pour toucher ratés au corps à corps et ne frappent pas en dernier avec une arme à deux mains.",
    ]),
];

// ---------------------------------------------------------------------------
// Aides pour le reste de l'app
// ---------------------------------------------------------------------------

export const isLegendsFaction = (faction?: Faction | null) => faction?.supplement === "legendes";

/** « Elfes (Mondes de Légendes) » → « Elfes », pour les écrans déjà dédiés au supplément. */
export const legendShortName = (name: string) => name.replace(/ \([^)]*\)$/, "");

export const isLegendChief = (u: Pick<ArmyUnit, "equipment">) => u.equipment.includes(LEGEND_CHIEF_ID);

export function formatLegendProfile(p: LegendProfile, language: "fr" | "en"): string {
  const [pv, att, h, v, d, arm] =
    language === "en" ? ["HP", "Att", "H", "W", "F", "Arm"] : ["PV", "Att", "H", "V", "D", "Arm"];
  const stats: [string, number | string][] = [[pv, p.pv], [att, p.att], [h, p.h], [v, p.v], [d, p.d]];
  if (p.arm) stats.push([arm, p.arm]);
  // Espaces insécables : un retour à la ligne ne sépare jamais « PV » de sa valeur.
  return stats.map(([label, value]) => `${label}\u00a0${value}`).join("\u00a0· ");
}

/** Règles propres au supplément, en plus de celles de `validateArmy`. */
export function validateLegendsArmy(army: ArmyUnit[], t: (key: string) => string): string[] {
  const errors: string[] = [];
  const count = (test: (u: ArmyUnit) => boolean) =>
    army.reduce((s, u) => s + (test(u) ? u.quantity || 1 : 0), 0);

  const warriors = count((u) => u.unitTypeId === "warrior");
  const heroes = count((u) => isLegendHero(u.unitTypeId));
  const chiefHeroes = count((u) => isLegendHero(u.unitTypeId) && isLegendChief(u));
  // Le héros nommé chef est « offert » ; chaque autre héros demande 10 guerriers.
  const extraHeroes = heroes - Math.min(1, chiefHeroes);
  const maxExtraHeroes = Math.floor(warriors / 10);
  if (extraHeroes > maxExtraHeroes) {
    errors.push(
      t("err_legendsHeroes").replace("$1", String(extraHeroes)).replace("$2", String(maxExtraHeroes))
    );
  }

  const namedItems = army.reduce(
    (s, u) => s + u.equipment.filter((id) => NAMED_ITEM_IDS.includes(id)).length * (u.quantity || 1), 0
  );
  if (namedItems > 1) errors.push(t("err_legendsNamedWeapon").replace("$1", String(namedItems)));
  if (army.some((u) => u.equipment.includes(KING_SWORD_ID) && !isLegendChief(u))) {
    errors.push(t("err_legendsKingSword"));
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Textes (fusionnés dans translations.ts)
// ---------------------------------------------------------------------------

export const legendsUi = {
  fr: {
    legendsEnter: "Jouer avec « Mondes de Légendes »",
    legendsUnofficial: "Non officiel",
    legendsExit: "Revenir aux armées officielles",
    legendsIntro: "Supplément non officiel pour le jeu Pillage, créé par Noodle. Choisissez votre peuple pour composer sa bande.",
    legendsPeople: "Peuple",
    legendsPeoplePlaceholder: "Choisir un peuple...",
    legendsConfirmSwitch: "Changer de jeu d'armées va dissoudre votre armée actuelle. Continuer ?",
    legendsExtras: "Créatures et héros hors catégorie",
    legendsExtrasHint: "À convenir avec votre adversaire.",
    legendsPdfNote: "Mondes de Légendes : supplément non officiel",
    err_legendsNoChief: "Votre bande a besoin d'un chef : recrutez un Chef, ou cochez « Chef de la bande » sur l'un de vos héros.",
    err_legendsHeroes: "Trop de héros en plus du chef ($1). Limite : $2 (1 par tranche de 10 guerriers).",
    err_legendsNamedWeapon: "Trop d'armes nommées ($1). Votre armée ne peut en posséder qu'une seule.",
    err_legendsKingSword: "L'Épée du roi ne peut être portée que par le chef de la bande.",
  },
  en: {
    legendsEnter: "Play with \"Mondes de Légendes\"",
    legendsUnofficial: "Unofficial",
    legendsExit: "Back to official armies",
    legendsIntro: "Unofficial supplement for Pillage, created by Noodle. Choose your people to build its warband.",
    legendsPeople: "People",
    legendsPeoplePlaceholder: "Choose a people...",
    legendsConfirmSwitch: "Switching army set will disband your current army. Continue?",
    legendsExtras: "Creatures and special heroes",
    legendsExtrasHint: "To be agreed with your opponent.",
    legendsPdfNote: "Mondes de Légendes: unofficial supplement",
    err_legendsNoChief: "Your warband needs a chief: recruit a Warlord, or tick \"Warband chief\" on one of your heroes.",
    err_legendsHeroes: "Too many heroes besides the chief ($1). Limit: $2 (1 per 10 warriors).",
    err_legendsNamedWeapon: "Too many named weapons ($1). Your army can only have one.",
    err_legendsKingSword: "The King's Sword can only be carried by the warband's chief.",
  },
};

const enPeoples = ["Elves", "Men", "Dwarves", "Orcs", "Goblins", "Halflings", "Tanarukks"];

const enRules: string[][] = [
  [
    "Elven grace: ignore movement penalties from difficult terrain (except impassable obstacles).",
    "Seasoned archers: an Elf shooting two arrows may pick two different targets.",
    "Keen senses: ignore shooting penalties from night and fog.",
  ],
  [
    "Determined: within 3\" of an allied hero, reroll failed Courage tests.",
    "Adaptability: once both sides are deployed, up to three Men may be redeployed within their zone.",
  ],
  [
    "Sturdy: on a 4+, a Dwarf ignores an effect that would push or throw them.",
    "Hard as nails: +2 to defence against poisoned wounds.",
    "Short legs: movement distance reduced by 2\".",
  ],
  [
    "Numerous: three Orcs in contact with the same enemy all get +1 to hit (not cumulative).",
    "Fear of daylight: -1 to Courage and morale tests in broad daylight.",
    "Orc shield: purely decorative, it gives no protection and cannot form a shield wall.",
  ],
  [
    "Climbers: +2 to climbing and jumping rolls.",
    "Deep dwellers: ignore penalties caused by night.",
    "Short legs: movement distance reduced by 2\".",
    "Slip through: may move through other allied Goblins.",
    "Poor fighters: -2 to all rolls to hit, both shooting and in melee.",
  ],
  [
    "Small size: -1 to hit a Halfling behind an obstacle; movement distance reduced by 3\".",
    "Strong will: on a 6, a Halfling ignores an enemy spell.",
    "Slinger: all of them carry a pocket sling, even with another weapon.",
    "Weak: -2 to hit in melee.",
  ],
  [
    "Unfeeling: ignore Courage and morale tests.",
    "Berserkers: these heroes reroll failed melee hits and do not strike last with a two-handed weapon.",
  ],
];

/** Dictionnaires EN : même principe que `translations.en.data` (nom FR ou identifiant → EN). */
export const legendsDataEn: Record<"factions" | "roles" | "equipment" | "factionRules", Record<string, string>> = {
  factions: Object.fromEntries(legendsFactions.map((f, i) => [f.id, `${enPeoples[i]} ${SUFFIX}`])),
  factionRules: Object.fromEntries(
    legendsFactions.flatMap((f, i) => f.specialRules.map((rule, j) => [rule, enRules[i][j]]))
  ),
  roles: {
    leg_captain: "Captain",
    leg_renowned: "Renowned hero",
    leg_legendary: "Legendary hero",
    leg_mage: "Magician",
    leg_berserker: "Berserker",
    leg_bearer: "Bearer",
    leg_grey_mage: "Grey mage",
    leg_c_spider: "Spider",
    leg_c_spider_mother: "Mother spider",
    leg_c_shadow: "Grey shadow",
    leg_c_troll: "Troll",
    leg_c_fire_demon: "Fire demon",
    leg_c_tree: "Ancient tree",
    leg_c_eagle: "Great eagle",
    leg_c_dragon: "Dragon",
  },
  equipment: {
    "Lame elfique": "Elven blade",
    "Arc elfique": "Elven bow",
    "Armure naine": "Dwarven armour",
    "Arme à deux mains": "Two-handed weapon",
    "Bouclier orque": "Orc shield",
    "Arc orque": "Orc bow",
    "Vargr": "Vargr",
    "Fronde de halfelin": "Halfling sling",
    "Arc court": "Short bow",
    "Poney": "Pony",
    "Pique": "Pike",
    leg_mithril: "Mithril armour",
    leg_king_sword: "King's Sword (named weapon)",
    leg_cursed_blade: "Cursed blade (named weapon)",
    leg_crystal_ball: "Crystal ball (named weapon)",
    leg_chief: "Warband chief",
    leg_poison: "Poisoned weapon",
    leg_fire: "Flaming weapon",
    leg_claws: "Fangs, claws and talons",
    leg_sting: "Poisoned sting",
    leg_tail: "Whip or tail",
    leg_fire_breath: "Fire breath (ranged)",
    leg_web: "Web (ranged)",
  },
};
