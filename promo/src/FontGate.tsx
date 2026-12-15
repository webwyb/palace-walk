import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
// Block rendering until the calligraphy subset and Songti glyphs are ready (no fallback-font frames).
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('400 200px "Ma Shan Zheng"', '故宫'),
      document.fonts.load('700 76px "Songti SC"', '紫禁城'),
      document.fonts.load('400 34px "Songti SC"', '紫禁城'),
    ]).then(() => document.fonts.ready).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
};
