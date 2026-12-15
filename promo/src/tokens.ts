// Visual tokens lifted from palace-walk's own src/ui.css and assets (title.png / seal.png).
export const C = {
  ink: '#201d19',        // --ink
  inkDeep: '#14110e',
  ivory: '#fff9e9',      // --ivory
  gilt: '#edd1a0',       // --gilt
  vermilion: '#b53928',  // --vermilion
  glass: 'rgba(34,30,27,.88)', // --bg (UI panels)
  lacquer: '#1d2440',    // plaque ground (palace plaques: deep blue lacquer + gilt border)
};
export const F = {
  zh: "'Songti SC','STSong','Noto Serif CJK SC','Source Han Serif SC',serif", // --type
  calli: "'Ma Shan Zheng', 'Songti SC', serif", // title calligraphy (OFL, same as site)
  latin: "Georgia, 'Times New Roman', serif", // site uses Georgia for numerals
};
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
