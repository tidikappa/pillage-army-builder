/**
 * Interface du supplément NON OFFICIEL et temporaire « Mondes de Légendes ».
 * Données et règles : data/legends.ts. Habillage : styles/legends.css.
 * Suppression : voir CLAUDE.md.
 */
import React from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { LEGENDS_ENABLED } from "../../data/legends";
import { useTranslation } from "./TranslationContext";
import legendsLogo from "../../../assets/legends/legends-logo.png";
import legendsOrnament from "../../../assets/legends/legends-ornament.avif";

// L'en-tête du site est rendu hors du builder : il suit l'habillage via ce petit état partagé.
let themeActive = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
function setTheme(active: boolean) {
  themeActive = active;
  document.documentElement.toggleAttribute("data-legends", active);
  listeners.forEach((listener) => listener());
}

/** Active l'habillage « Mondes de Légendes » tant que le builder est affiché dans ce mode. */
export function useLegendsTheme(active: boolean) {
  React.useLayoutEffect(() => {
    setTheme(active);
    return () => setTheme(false);
  }, [active]);
}

export const useLegendsActive = () => React.useSyncExternalStore(subscribe, () => themeActive);

/** Ornement des chapitres du livret : prend la place de la lance qui sépare les sections. */
export function LegendsSeparator() {
  return <img src={legendsOrnament} alt="" aria-hidden="true" className="w-60 sm:w-80 h-auto opacity-55" />;
}

/** Prend la place du logo Pillage dans l'en-tête quand le supplément est actif. */
export function LegendsLogo() {
  return (
    <img
      src={legendsLogo}
      alt="Mondes de Légendes"
      className="w-40 sm:w-52 h-auto animate-in fade-in duration-300"
    />
  );
}

/** Lien discret, sous le choix de faction, pour entrer dans le supplément ou en sortir. */
export function LegendsToggle({ active, onSwitch }: { active: boolean; onSwitch: (on: boolean) => void }) {
  const { t } = useTranslation();
  if (!LEGENDS_ENABLED && !active) return null;
  return (
    <button
      type="button"
      onClick={() => onSwitch(!active)}
      className="inline-flex items-center flex-wrap gap-x-2 gap-y-1 pl-1 pt-2 text-xs text-left text-stone-400 hover:text-stone-200 transition-colors"
    >
      {active ? (
        <>
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span className="underline underline-offset-4 decoration-white/20">{t("legendsExit")}</span>
        </>
      ) : (
        <>
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="underline underline-offset-4 decoration-white/20">{t("legendsEnter")}</span>
          <span className="text-stone-500">({t("legendsUnofficial").toLowerCase()})</span>
        </>
      )}
    </button>
  );
}

/** Remplace le titre d'accueil du builder quand le supplément est actif. */
export function LegendsIntro() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-2 text-center animate-in fade-in duration-300">
      <h2 className="sr-only">Mondes de Légendes</h2>
      <span className="legends-badge mb-2">{t("legendsUnofficial")}</span>
      <p className="text-[#232221] font-medium max-w-md mx-auto leading-relaxed">{t("legendsIntro")}</p>
    </div>
  );
}
