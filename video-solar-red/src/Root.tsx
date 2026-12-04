import React from 'react';
import {Composition} from 'remotion';
import {SolarRed} from './SolarRed';
import {Ep2Baterias, TOTAL_FRAMES} from './Ep2Baterias';
import {Thumb2} from './Thumb2';
import {Ep3Sistemas, EP3_FRAMES} from './Ep3Sistemas';

export const Root: React.FC = () => (
	<>
		<Composition id="SolarRed" component={SolarRed} durationInFrames={1400} fps={30} width={1080} height={1920} />
		<Composition
			id="Ep2Baterias"
			component={Ep2Baterias}
			durationInFrames={TOTAL_FRAMES}
			fps={30}
			width={1080}
			height={1920}
			defaultProps={{withAudio: true}}
		/>
		<Composition id="Thumb2" component={Thumb2} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Ep3Sistemas" component={Ep3Sistemas} durationInFrames={EP3_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withAudio: true}} />
	</>
);
