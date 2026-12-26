import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import theme from 'shiki/themes/github-dark-default.mjs';
import tsx from 'shiki/langs/tsx.mjs';
import { tokenizeCode } from './highlighter';

const ready = createHighlighterCore({
  themes: [theme],
  langs: [tsx],
  engine: createJavaScriptRegexEngine(),
});

self.onmessage = async ({ data }: MessageEvent<{ id: number; code: string }>) => {
  try {
    const lines = tokenizeCode(await ready, data.code);
    self.postMessage({ id: data.id, lines });
  } catch {
    // Plain text is already on screen. Keep it available for selection and copying.
    self.postMessage({ id: data.id, lines: null });
  }
};
