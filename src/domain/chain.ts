import { FLAT } from './seal';
import { sealOf } from './sha256';

export interface Block { text: string; /** Seal this block was moulded on. */ prev: string }

export const blockSeal = (block: Block) => sealOf(`${block.prev}\n${block.text}`);

export function buildChain(texts: readonly string[]): Block[] {
  let prev = FLAT;
  return texts.map((text) => {
    const block = { text, prev };
    prev = blockSeal(block);
    return block;
  });
}

/** Indexes of the blocks whose mould no longer matches the seal before them. */
export function brokenLinks(chain: readonly Block[]): number[] {
  return chain.flatMap((block, i) => (i > 0 && block.prev !== blockSeal(chain[i - 1]!) ? [i] : []));
}

export const editBlock = (chain: readonly Block[], index: number, text: string) =>
  chain.map((block, i) => (i === index ? { ...block, text } : block));

/** Makes a new mould for one block. Its own seal changes, so the next one breaks. */
export const remould = (chain: readonly Block[], index: number) =>
  chain.map((block, i) => (i === index && i > 0 ? { ...block, prev: blockSeal(chain[i - 1]!) } : block));
