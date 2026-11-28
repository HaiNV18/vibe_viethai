/**
 * Trusted local sticker catalog.
 * Messages store only `sticker_id`; the UI maps valid IDs to these local SVG assets.
 * Untrusted IDs or arbitrary URLs are never rendered.
 */

export const STICKER_CATALOG = Object.freeze([
  Object.freeze({
    id: 'wave-hi',
    label: 'Chào nhé!',
    assetPath: 'assets/stickers/wave-hi.svg',
  }),
  Object.freeze({
    id: 'heart-spark',
    label: 'Thả tim',
    assetPath: 'assets/stickers/heart-spark.svg',
  }),
  Object.freeze({
    id: 'laugh-joy',
    label: 'Cười lớn',
    assetPath: 'assets/stickers/laugh-joy.svg',
  }),
  Object.freeze({
    id: 'thumbs-up',
    label: 'Tuyệt vời',
    assetPath: 'assets/stickers/thumbs-up.svg',
  }),
  Object.freeze({
    id: 'coffee-break',
    label: 'Cà phê thôi',
    assetPath: 'assets/stickers/coffee-break.svg',
  }),
  Object.freeze({
    id: 'party-pop',
    label: 'Chúc mừng',
    assetPath: 'assets/stickers/party-pop.svg',
  }),
  Object.freeze({
    id: 'cool-shades',
    label: 'Quá ngầu',
    assetPath: 'assets/stickers/cool-shades.svg',
  }),
  Object.freeze({
    id: 'thinking-hmm',
    label: 'Để nghĩ xem',
    assetPath: 'assets/stickers/thinking-hmm.svg',
  }),
]);

const STICKER_MAP = new Map(STICKER_CATALOG.map((item) => [item.id, item]));

export function getStickerById(stickerId) {
  if (typeof stickerId !== 'string') return null;
  return STICKER_MAP.get(stickerId) || null;
}
