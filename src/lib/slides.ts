import { parseLyrics } from './lyrics';

export type Slide =
  | { kind: 'title' }
  | { kind: 'verse'; number: number; text: string }
  | { kind: 'chorus'; text: string }
  | { kind: 'text'; text: string };

/**
 * Builds the projection order of a song.
 *
 * In the stored lyrics the chorus appears only once (after the verse it was typed under), but it
 * is sung after every verse. So for each verse we add the chorus right after it:
 * the chorus written just after that verse if any, otherwise the last one defined before it,
 * otherwise the first chorus of the song. Songs without a chorus go verse by verse.
 */
export function buildSlides(lyrics: string): Slide[] {
  const blocks = parseLyrics(lyrics);
  const firstChorus = blocks.find((b) => b.kind === 'chorus');
  const slides: Slide[] = [{ kind: 'title' }];

  let current = firstChorus && firstChorus.kind === 'chorus' ? firstChorus.text : null;
  let hasVerse = false;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.kind === 'text') {
      if (block.text) slides.push({ kind: 'text', text: block.text });
      continue;
    }
    if (block.kind === 'chorus') {
      // Chorus before the first verse, or a song made only of a chorus: show it once here.
      if (!hasVerse) {
        current = block.text;
        const next = blocks.slice(i + 1).find((b) => b.kind !== 'text');
        if (!next || next.kind === 'chorus') slides.push({ kind: 'chorus', text: block.text });
      }
      continue;
    }

    hasVerse = true;
    slides.push({ kind: 'verse', number: block.number, text: block.text });

    const next = blocks[i + 1];
    if (next && next.kind === 'chorus') current = next.text;
    if (current) slides.push({ kind: 'chorus', text: current });
  }

  return slides;
}
