import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ease, shuffled } from "../run";

// Cards that fly from one point onto their stacks. Signal Machine and the prediction scorecard use it.

/** Size of a card, and the height it adds to its stack. */
export const CARD = { width: 2.5, depth: 1.75, thick: 0.12, rise: 0.165 };
/** Seconds between two cards, and seconds a card is in the air. */
const EVERY = 0.034;
const FLY = 0.62;

export interface Card {
  /** Its place in its stack, from below. */
  level: number;
  /** When it leaves. */
  start: number;
  x: number;
  z: number;
  turn: number;
}

/** Small differences, so that a stack looks as if somebody had put the cards down. */
export const scatter = (random: () => number) => ({
  x: (random() - 0.5) * 0.14,
  z: (random() - 0.5) * 0.12,
  turn: (random() - 0.5) * 0.16,
  tone: 0.9 + random() * 0.18,
});

/** Cards arrive in a mixed order, and each lands on top of its stack as it is then. */
export function deal<Stack>(cards: (Card & { stack: Stack })[], random: () => number): void {
  const heights = new Map<Stack, number>();
  shuffled(cards.length, random).forEach((index, turn) => {
    const card = cards[index];
    card.level = heights.get(card.stack) ?? 0;
    card.start = 0.1 + turn * EVERY;
    heights.set(card.stack, card.level + 1);
  });
}

export const flightTime = (cards: number) => cards * EVERY + FLY + 0.5;

/** Where a card is at a time: writes `matrix`, and returns how far it is on its way from 0 to 1. */
export function createFlight(source: number) {
  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const euler = new Euler();
  const scale = new Vector3();
  const pose = (card: Card, time: number): number => {
    const part = ease.clamp((time - card.start) / FLY);
    const there = ease.inOut(part);
    const rest = card.level * CARD.rise + CARD.thick / 2 + 0.005;
    position.set(source + (card.x - source) * there, 9.4 + (rest - 9.4) * ease.out(part) + Math.sin(Math.PI * part) * 0.5, card.z);
    rotation.setFromEuler(euler.set((1 - there) * 1.3, card.turn + (1 - there) * 1.1, 0));
    scale.setScalar(part <= 0 ? 0.0001 : Math.min(1, part * 6));
    matrix.compose(position, rotation, scale);
    return there;
  };
  return { matrix, pose };
}
