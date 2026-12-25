import type { CSSProperties } from "react";

const NIGHT = "#f7efe4";

/** Colour field behind each project, taken from its own screens. The second
 *  value is the ink, for the papers that are too dark for black text. */
const papers: Record<string, readonly [paper: string, ink?: string]> = {
  informatica: ["#b4c4fb"],
  bebras: ["#f7af2e"],
  casera: ["#ff9eb5"],
  cupo: ["#cdeed6"],
  zaha: ["#2b241e", "#f6e9d5"],
  valle: ["#ecebe7"],
  slash: ["#58c8f8"],
  banex: ["#ffa98c"],
  flux: ["#3f35cf", NIGHT],
  semantic: ["#cfe5cb"],
  infoweb: ["#3a1b57", NIGHT],
  eco: ["#7fdca0"],
  sheet: ["#d6d0ff"],
  herbas: ["#c8c1b5"],
  contest: ["#f58474"],
  depa: ["#b7bcc6"],
  invita: ["#f3a76d"],
  code: ["#a8c7ff"],
  ayni: ["#f1cdb2"],
  siss: ["#1d2d80", NIGHT],
  sansi: ["#bcd684"],
  audio: ["#43d17f"],
  damas: ["#e7c530"],
  snake: ["#d3ee66"],
  tres: ["#7ff0cf"],
  old: ["#efe8c0"],
};

export const paperOf = (video: string) => papers[video]?.[0] ?? "#ecebe7";

/** Class and variables for anything painted with a project's colour. */
export function onPaper(video: string) {
  const [paper, ink] = papers[video] ?? ["#ecebe7"];
  return {
    tone: ink ? "on-night" : "on-paper",
    style: { "--paper": paper, "--ink": ink ?? "#0a0a0a" } as CSSProperties,
  };
}
