import React from 'react';
import { Composition } from 'remotion';
import '@fontsource/ma-shan-zheng';
import { Main, DURATION } from './Main';
import { FontGate } from './FontGate';

export const Root: React.FC = () => (
  <Composition id="PalacePromo" component={() => <FontGate><Main /></FontGate>} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
);
