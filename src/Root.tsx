import React from 'react';
import {Composition} from 'remotion';
import {AhlaCardAd} from './AhlaCardAd';
import {AhlaCardAdV2} from './v2/AhlaCardAdV2';
import {TOTAL as V3_TOTAL} from './v3/helpers';
import {TransferAd} from './v3/TransferAd';
import {SYRIA_SECONDS, SyriaAd} from './v5/SyriaAd';
import {SHOWCASE_SECONDS, ShowcaseAd} from './v4/ShowcaseAd';
import {DURATION, FPS, HEIGHT, WIDTH} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AhlaCardAd" component={AhlaCardAd} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="AhlaCardAdV2" component={AhlaCardAdV2} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition
      id="AhlaCardAdV2Mascot"
      component={AhlaCardAdV2}
      defaultProps={{audio: 'audio/mix-v2-vo-mona.wav', mascot: true}}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="AhlaCardAdV2VO"
      component={AhlaCardAdV2}
      defaultProps={{audio: 'audio/mix-v2-vo.wav'}}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition id="AhlaCardTransfer" component={TransferAd} durationInFrames={V3_TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="AhlaCardShowcase" component={ShowcaseAd} durationInFrames={Math.round(SHOWCASE_SECONDS * 60)} fps={60} width={WIDTH} height={HEIGHT} defaultProps={{audio: 'audio/showcase-mix.wav' as string | undefined}} />
    <Composition id="AhlaCardSyria" component={SyriaAd} durationInFrames={Math.round(SYRIA_SECONDS * 60)} fps={60} width={WIDTH} height={HEIGHT} defaultProps={{audio: "audio/syria-mix.wav" as string | undefined}} />
  </>
);
