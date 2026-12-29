import { describe, it, expect } from "vitest";
import { ArmyUnit, Faction, UnitRole, factions, getFoederatiAllyCandidates, isCommandUnit } from "./gameData";
import { isLegendCreature, isLegendHero, legendsDataEn, legendsFactions, legendsUi, legendShortName } from "./legends";
import { validateArmy } from "../components/pillages/validation";
import { getUnitDisplayName } from "../components/pillages/unitNaming";

const t = (key: string) => key;
const get = (id: string) => factions.find((f) => f.id === id) as Faction;
const u = (role: UnitRole, equipment: string[] = [], quantity = 1): ArmyUnit => ({
  instanceId: Math.random().toString(36), unitTypeId: role, equipment, quantity,
});
/** Prix d'une option pour un rôle, retrouvée par son nom affiché. */
const price = (factionId: string, name: string, role: UnitRole = "warrior") =>
  get(factionId).availableEquipment.find((e) => e.name === name)?.costs[role];
const base = (factionId: string, role: UnitRole) => get(factionId).units.find((x) => x.id === role)?.baseCost;

describe("Mondes de Légendes : données", () => {
  it("ajoute les 7 peuples sans toucher aux factions officielles", () => {
    expect(legendsFactions.map((f) => legendShortName(f.name))).toEqual(
      ["Elfes", "Hommes", "Nains", "Orques", "Gobelins", "Halfelins", "Tanarukks"]
    );
    expect(factions.filter((f) => f.supplement === "legendes")).toHaveLength(7);
    expect(getFoederatiAllyCandidates().some((f) => f.supplement === "legendes")).toBe(false);
  });

  it("donne un coût explicite (nombre ou null) à chaque option, pour chaque unité", () => {
    for (const f of legendsFactions) {
      expect(new Set(f.availableEquipment.map((e) => e.id)).size).toBe(f.availableEquipment.length);
      for (const e of f.availableEquipment) for (const x of f.units) {
        const c = e.costs[x.id];
        expect(c === null || Number.isFinite(c), `${f.id} ${e.id} ${x.id}`).toBe(true);
      }
    }
  });

  it("reprend les coûts du livret", () => {
    const warriors = { leg_elves: 15, leg_men: 10, leg_dwarves: 10, leg_orcs: 10, leg_goblins: 5, leg_halflings: 5, leg_tanarukks: 10 };
    for (const [id, cost] of Object.entries(warriors)) {
      expect(base(id, "warrior"), id).toBe(cost);
      expect(base(id, "warlord"), id).toBe(30);
    }
    const heroes: Record<string, (number | undefined)[]> = {
      leg_elves: [70, 140, 240, 280], leg_men: [70, 140, 240, 180], leg_dwarves: [70, 100, 170, undefined],
      leg_orcs: [50, 90, 180, 110], leg_goblins: [50, 80, 120, 120], leg_halflings: [50, 90, 170, undefined],
      leg_tanarukks: [50, 80, 120, undefined],
    };
    for (const [id, costs] of Object.entries(heroes)) {
      expect((["leg_captain", "leg_renowned", "leg_legendary", "leg_mage"] as UnitRole[]).map((r) => base(id, r)), id).toEqual(costs);
    }
    expect(base("leg_tanarukks", "leg_berserker")).toBe(50);
    expect(base("leg_men", "leg_c_dragon")).toBe(420);

    expect(price("leg_elves", "Lame elfique")).toBe(20);
    expect(price("leg_elves", "Arc elfique")).toBe(40);
    expect(price("leg_dwarves", "Armure naine")).toBe(15);
    expect(price("leg_dwarves", "Bouclier")).toBe(10);
    expect(price("leg_dwarves", "Armure de mithril")).toBe(80);
    expect(price("leg_men", "Armure de mithril")).toBe(50);
    expect(price("leg_dwarves", "Cor de guerre")).toBe(0);
    expect(price("leg_orcs", "Vargr")).toBe(40);
    expect(price("leg_goblins", "Vargr")).toBe(60);
    expect(price("leg_orcs", "Bouclier orque")).toBe(0);
    expect(price("leg_halflings", "Poney")).toBe(40);
    expect(price("leg_halflings", "Bannière")).toBe(30);
    expect(price("leg_halflings", "Armure")).toBeUndefined();
    expect(price("leg_tanarukks", "Arbalète")).toBe(30);
    expect(price("leg_tanarukks", "Cor de guerre")).toBe(30);
    expect(price("leg_tanarukks", "Cheval")).toBeUndefined();
  });

  it("réserve les armes nommées aux héros et les armes monstrueuses aux créatures", () => {
    expect(price("leg_men", "Épée du roi (arme nommée)", "leg_captain")).toBe(40);
    expect(price("leg_men", "Épée du roi (arme nommée)", "warrior")).toBeNull();
    expect(price("leg_men", "Épée du roi (arme nommée)", "warlord")).toBeNull();
    expect(price("leg_men", "Souffle de feu (tir)", "leg_c_dragon")).toBe(80);
    expect(price("leg_men", "Souffle de feu (tir)", "leg_captain")).toBeNull();
    expect(price("leg_men", "Armure", "leg_c_dragon")).toBeNull();
    expect(isLegendHero("leg_captain") && !isLegendHero("leg_c_troll") && isLegendCreature("leg_c_troll")).toBe(true);
  });

  it("est entièrement traduit en anglais", () => {
    expect(Object.keys(legendsUi.en)).toEqual(Object.keys(legendsUi.fr));
    for (const f of legendsFactions) {
      expect(legendsDataEn.factions[f.id]).toBeTruthy();
      for (const rule of f.specialRules) expect(legendsDataEn.factionRules[rule], rule).toBeTruthy();
      for (const x of f.units) if (x.id.startsWith("leg_")) expect(legendsDataEn.roles[x.id], x.id).toBeTruthy();
      for (const e of f.availableEquipment) if (e.id.startsWith("leg_")) expect(legendsDataEn.equipment[e.id], e.id).toBeTruthy();
    }
  });
});

describe("Mondes de Légendes : composition", () => {
  const men = get("leg_men");
  const warriors = (n: number) => u("warrior", ["prot_none", "mel_imp", "ran_none"], n);

  it("exige un chef : guerrier-chef ou héros nommé chef", () => {
    expect(validateArmy([warriors(10)], men, t)).toEqual(["err_legendsNoChief"]);
    expect(validateArmy([warriors(10), u("warlord")], men, t)).toEqual([]);
    expect(validateArmy([warriors(5), u("leg_captain", ["leg_chief"])], men, t)).toEqual([]);
    expect(validateArmy([warriors(10), u("warlord"), u("leg_captain", ["leg_chief"])], men, t)).toEqual(["err_tooManyWarlords"]);
  });

  it("autorise 1 héros par tranche de 10 guerriers, en plus du héros-chef", () => {
    const chief = u("leg_legendary", ["leg_chief"]);
    expect(validateArmy([warriors(20), chief, u("leg_captain"), u("leg_mage")], men, t)).toEqual([]);
    expect(validateArmy([warriors(19), chief, u("leg_captain"), u("leg_mage")], men, t)).toEqual(["err_legendsHeroes"]);
    expect(validateArmy([warriors(9), u("warlord"), u("leg_captain")], men, t)).toEqual(["err_legendsHeroes"]);
    // Les créatures ne sont pas des héros.
    expect(validateArmy([warriors(5), chief, u("leg_c_troll", ["mel_imp", "leg_claws"])], men, t)).toEqual([]);
  });

  it("limite à une arme nommée, l'Épée du roi étant réservée au chef", () => {
    const w = warriors(20);
    expect(validateArmy([w, u("leg_captain", ["leg_chief", "leg_king_sword"])], men, t)).toEqual([]);
    expect(validateArmy([w, u("leg_captain", ["leg_chief", "leg_king_sword", "leg_crystal_ball"])], men, t)).toEqual(["err_legendsNamedWeapon"]);
    expect(validateArmy([w, u("warlord"), u("leg_captain", ["leg_king_sword"])], men, t)).toEqual(["err_legendsKingSword"]);
  });

  it("compte vargrs et arcs dans les quotas, mais pas la fronde des Halfelins", () => {
    const orcs = get("leg_orcs");
    const halflings = get("leg_halflings");
    const chief = u("warlord");
    expect(validateArmy([u("warrior", ["spec_horse"], 5), warriors(4), chief], orcs, t)).toEqual(["err_tooManyCavalry"]);
    expect(validateArmy([u("warrior", ["ran_bow"], 5), warriors(4), chief], orcs, t)).toEqual(["err_tooManyShooters"]);
    expect(validateArmy([u("warrior", ["prot_none", "mel_imp", "ran_none"], 12), chief], halflings, t)).toEqual([]);
  });

  it("traite le héros-chef comme une figurine de commandement et nomme les héros", () => {
    const hero = u("leg_captain", ["leg_chief"]);
    expect(isCommandUnit(hero)).toBe(true);
    expect(isCommandUnit(u("leg_captain"))).toBe(false);
    expect(getUnitDisplayName(hero, men, "fr", (_t, _id, d) => d)).toBe("Capitaine");
  });
});
