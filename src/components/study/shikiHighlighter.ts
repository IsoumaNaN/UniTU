import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import langC from "@shikijs/langs/c";
import langJava from "@shikijs/langs/java";
import langBash from "@shikijs/langs/bash";
import themeLight from "@shikijs/themes/github-light";
import themeDark from "@shikijs/themes/github-dark-default";

let cached: HighlighterCore | null = null;
let pending: Promise<HighlighterCore> | null = null;

export function loadFineGrainedHighlighter(): Promise<HighlighterCore> {
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    pending = createHighlighterCore({
      themes: [themeLight, themeDark],
      langs: [langC, langJava, langBash],
      engine: createJavaScriptRegexEngine(),
    }).then((hl) => {
      cached = hl;
      return hl;
    });
  }
  return pending;
}
