import React from 'react';
import {Composition} from 'remotion';
import {SolarRed} from './SolarRed';
import {Ep2Baterias, T2} from './Ep2Baterias';

export const Root: React.FC = () => (
	<>
		<Composition id="SolarRed" component={SolarRed} durationInFrames={1400} fps={30} width={1080} height={1920} />
		<Composition
			id="Ep2Baterias"
			component={Ep2Baterias}
			durationInFrames={T2.total}
			fps={30}
			width={1080}
			height={1920}
			defaultProps={{withAudio: false}}
		/>
	</>
);
