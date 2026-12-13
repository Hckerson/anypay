import type { Transition, Variants } from "motion/react";
import type { ReactNode } from "react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { NDEKO_INSTANT, NDEKO_SPRING } from "@/lib/ui/ndeko";

export type WordRollDirection = "up" | "down";

export type WordRollWord = string | { key: string; text: string; node: ReactNode };

export type RollItem = { key: string; text: string; node: ReactNode };

export type SlotPlan = { index: number; item: RollItem | null; enterDelay: number; exitDelay: number };

type WordMotion = { direction: WordRollDirection; delay: number };

const ENTER_DURATION = MOTION_DURATION.slow;

const EXIT_DURATION = MOTION_DURATION.normal;

const ENTER_STAGGER = 0.07;

const EXIT_STAGGER = 0.05;

const BLURRED = "blur(4px)";

const SHARP = "blur(0px)";

const RESTING = "translateY(0%)";

const BELOW = "translateY(110%)";

const ABOVE = "translateY(-110%)";

const FADE: Transition = { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out };

const entering = (direction: WordRollDirection) => (direction === "down" ? ABOVE : BELOW);

const leaving = (direction: WordRollDirection) => (direction === "down" ? BELOW : ABOVE);

const ROLL_VARIANTS: Variants = {
    hidden: (motion: WordMotion) => ({ transform: entering(motion.direction), filter: BLURRED }),
    shown: (motion: WordMotion) => ({ transform: RESTING, filter: SHARP, transition: { duration: ENTER_DURATION, ease: MOTION_EASE.out, delay: motion.delay } }),
    gone: (motion: WordMotion) => ({ transform: leaving(motion.direction), filter: BLURRED, transition: { duration: EXIT_DURATION, ease: MOTION_EASE.in, delay: motion.delay } }),
};

const FADE_VARIANTS: Variants = { hidden: { opacity: 0 }, shown: { opacity: 1, transition: FADE }, gone: { opacity: 0, transition: FADE } };

export const rollVariantsOf = (shouldReduceMotion: boolean | null) => (shouldReduceMotion ? FADE_VARIANTS : ROLL_VARIANTS);

export const rollSlideOf = (shouldReduceMotion: boolean | null): Transition => (shouldReduceMotion ? NDEKO_INSTANT : NDEKO_SPRING);

const itemOf = (word: WordRollWord): RollItem =>
    typeof word === "string" ? { key: `word:${word}`, text: word, node: word } : { key: `node:${word.key}`, text: word.text, node: word.node };

export const itemsOf = (text: string | undefined, words: readonly WordRollWord[] | undefined) => {
    if (words) return words.map(itemOf);
    const trimmed = (text ?? "").trim();
    return trimmed === "" ? [] : trimmed.split(/\s+/).map(itemOf);
};

export const haveSameKeys = (first: readonly string[], second: readonly string[]) =>
    first.length === second.length && first.every((key, index) => key === second[index]);

export const trendOf = (previous: number | undefined, next: number | undefined, current: WordRollDirection): WordRollDirection => {
    if (previous === undefined || next === undefined) return current;
    return next < previous ? "down" : "up";
};

const changeAt = (index: number, previousKeys: readonly string[], items: readonly RollItem[]) => {
    const previousKey = previousKeys[index] ?? null;
    const item = items[index] ?? null;
    const key = item ? item.key : null;
    const isChanged = previousKey !== key;
    return { index, item, exits: isChanged && previousKey !== null, enters: isChanged && key !== null };
};

const exitPhaseOf = (exitCount: number) => (exitCount === 0 ? 0 : EXIT_DURATION + (exitCount - 1) * EXIT_STAGGER);

export const planSlots = (previousKeys: readonly string[], items: readonly RollItem[], slotCount: number): SlotPlan[] => {
    const changes = Array.from({ length: slotCount }, (_, index) => changeAt(index, previousKeys, items));
    const exitPhase = exitPhaseOf(changes.filter((change) => change.exits).length);
    let exitRank = 0;
    let enterRank = 0;
    return changes.map((change) => {
        let exitDelay = 0;
        let exitEnd = 0;
        let enterDelay = 0;
        if (change.exits) {
            exitDelay = exitRank * EXIT_STAGGER;
            exitEnd = exitDelay + EXIT_DURATION;
            exitRank += 1;
        }
        if (change.enters) {
            enterDelay = exitPhase + enterRank * ENTER_STAGGER - exitEnd;
            enterRank += 1;
        }
        return { index: change.index, item: change.item, enterDelay, exitDelay };
    });
};
