import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import {H, W} from './brand';
import {JOKER_FRAMES, Joker} from './reels/Joker';
import {FARBE_FRAMES, Farbe} from './reels/Farbe';
import {HAAR_FRAMES, Haar} from './reels/Haar';
import {KLICKS_FRAMES, Klicks} from './reels/Klicks';

export const Root: React.FC = () => (
  <>
    <Composition id="joker" component={Joker} durationInFrames={JOKER_FRAMES} fps={30} width={W} height={H} />
    <Composition id="klicks" component={Klicks} durationInFrames={KLICKS_FRAMES} fps={30} width={W} height={H} />
    <Composition id="farbe" component={Farbe} durationInFrames={FARBE_FRAMES} fps={30} width={W} height={H} />
    <Composition id="haar" component={Haar} durationInFrames={HAAR_FRAMES} fps={30} width={W} height={H} />
  </>
);
