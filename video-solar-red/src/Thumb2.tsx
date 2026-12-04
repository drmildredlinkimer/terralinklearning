import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from './SolarRed';
import {Defs, Battery} from './Ep2Baterias';

// Miniatura YouTube Shorts — Episodio 2 (1080×1920)
export const Thumb2: React.FC = () => (
	<AbsoluteFill style={{background: `radial-gradient(circle at 50% 62%, #1D3A5A 0%, ${C.bgDay} 55%, #070F1A 100%)`}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
			<Defs />
			{/* plomo ×2 */}
			<g transform="translate(95,1110)">
				<Battery x={50} y={-50} kind="pb" s={1.05} label={false} />
				<Battery x={0} y={0} kind="pb" s={1.05} />
			</g>
			{/* litio ×1 */}
			<g transform="translate(640,1110)">
				<Battery x={0} y={0} kind="li" s={1.05} />
			</g>
			<text x={262} y={1500} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.sun}>
				×2
			</text>
			<text x={797} y={1500} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.ac}>
				×1
			</text>
			<text x={262} y={1570} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill={C.text}>
				PLOMO
			</text>
			<text x={797} y={1570} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill={C.text}>
				LITIO
			</text>
			<text x={540} y={1400} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={C.muted}>
				vs
			</text>
		</svg>
		<div
			style={{
				position: 'absolute',
				top: 380,
				left: 60,
				right: 60,
				textAlign: 'center',
				fontFamily: FONT,
				color: C.text,
			}}
		>
			<div style={{fontSize: 44, fontWeight: 800, letterSpacing: 6, color: C.alert}}>APAGÓN DE 8 HORAS</div>
			<div style={{fontSize: 132, fontWeight: 900, lineHeight: 1.02, letterSpacing: -3, marginTop: 24}}>
				¿Cuántas
				<br />
				<span style={{color: C.sun}}>baterías</span>
				<br />
				necesitas?
			</div>
			<div
				style={{
					display: 'inline-block',
					marginTop: 34,
					padding: '14px 30px',
					borderRadius: 999,
					backgroundColor: C.text,
					color: C.bgDay,
					fontSize: 40,
					fontWeight: 800,
				}}
			>
				Misma etiqueta: 100 Ah
			</div>
		</div>
	</AbsoluteFill>
);
