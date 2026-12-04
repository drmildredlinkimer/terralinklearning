import React from 'react';
import {
	AbsoluteFill,
	Audio,
	interpolate,
	interpolateColors,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	Easing,
} from 'remotion';
import {C, FONT, Caption} from './SolarRed';

/*
 * Episodio 2 — ¿Cuánta batería necesitas para un apagón?
 *
 * Datos (fuentes en guion-ep2.md):
 *  Refrigeradora: 402 kWh/año (ENERGY STAR, Frigidaire FRTE2246AW) → 402/365 × 8/24 = 367 Wh
 *  4 bombillos LED de 9 W (FTC) → 4 × 9 × 8 = 288 Wh
 *  Router + módem 12,7 W (Malmodin et al., 2023) → 12,7 × 8 = 102 Wh
 *  Total 757 Wh × 1,10 (pérdidas del inversor, 5–15 % según Unbound Solar) = 833 Wh ≈ 800 Wh
 *  LiFePO4 al 80 %: 833 / 0,8 = 1041 Wh → 1 × (12,8 V × 100 Ah = 1280 Wh)
 *  Plomo-ácido al 50 %: 833 / 0,5 = 1666 Wh → 2 × (12 V × 100 Ah = 1200 Wh)
 */

// Inicio de cada frase del guion, en segundos (provisional; se reemplaza con los tiempos del audio)
export const TL = [
	0, // 0  Se va la luz. Ocho horas.
	2.38, // 1  Y tú solo quieres tres cosas…
	7.96, // 2  ¿Cuánta batería necesitas para eso?
	9.97, // 3  (frase eliminada en la versión grabada)
	9.97, // 4  Primero sumas lo que gastan…
	14.76, // 5  En este ejemplo, unos ochocientos…
	17.32, // 6  Ahora viene lo que casi nadie revisa… / no se puede vaciar hasta el fondo
	21.81, // 7  La de plomo…
	30.74, // 8  La de litio aguanta mucho más.
	32.82, // 9  Entonces, dos baterías…
	42.0, // 10 Ojo: el inversor… (+2 s de pausa insertada en el audio a 39,6 s)
	47.48, // 11 Y si todavía no tienes paneles…
]; // sincronizado con public/voz-ep2.mp3 (silencios detectados con ffmpeg)
export const END_S = 56;
// Momentos internos (segundos), también ajustables al audio
export const SUB = {
	blackout: 1.0,
	comida: 4.4,
	luz: 5.6,
	internet: 6.6,
	etiqueta: 34.2, // "misma capacidad en la etiqueta"
	need: 36.0,
	litioUtil: 36.3, // "Con la de litio te alcanza una"
	litioUna: 37.0,
	plomoUtil: 38.0, // "Con la de plomo necesitas dos"
	plomoCmp: 38.6,
	plomoDos: 39.2,
	cta: 53.4,
};

const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const S = TL.map(fr);
export const TOTAL_FRAMES = fr(END_S);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const win = (f: number, a: number, b: number, d = 10) =>
	interpolate(f, [a, a + d, b - d, b], [0, 1, 1, 0], clamp);

// ---------- Definiciones SVG (gradientes, sombras) ----------
export const Defs: React.FC = () => (
	<defs>
		<filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
			<feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity="0.5" />
		</filter>
		<filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="30" />
		</filter>
		<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#3B4A5C" />
			<stop offset="1" stopColor="#2A3646" />
		</linearGradient>
		<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#5A4636" />
			<stop offset="1" stopColor="#3A2C22" />
		</linearGradient>
		<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#0B1630" />
			<stop offset="1" stopColor="#24375E" />
		</linearGradient>
		<linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stopColor="#DCE3EA" />
			<stop offset="0.45" stopColor="#F7F9FB" />
			<stop offset="1" stopColor="#B9C4CF" />
		</linearGradient>
		<linearGradient id="liCase" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stopColor="#4A5D73" />
			<stop offset="1" stopColor="#1E2935" />
		</linearGradient>
		<linearGradient id="pbCase" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stopColor="#3A3A3A" />
			<stop offset="1" stopColor="#0E0E0E" />
		</linearGradient>
		<linearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#6B7C8F" />
			<stop offset="1" stopColor="#3D4B5A" />
		</linearGradient>
		<linearGradient id="inv" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stopColor="#F3F6F9" />
			<stop offset="1" stopColor="#C3CDD7" />
		</linearGradient>
		<radialGradient id="lampGlow">
			<stop offset="0" stopColor="#FFE3A3" stopOpacity="0.9" />
			<stop offset="1" stopColor="#FFE3A3" stopOpacity="0" />
		</radialGradient>
		<radialGradient id="moon">
			<stop offset="0" stopColor="#8FB0E8" stopOpacity="0.35" />
			<stop offset="1" stopColor="#8FB0E8" stopOpacity="0" />
		</radialGradient>
		<pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
			<rect width="16" height="16" fill="#3A1418" />
			<line x1="0" y1="0" x2="0" y2="16" stroke={C.alert} strokeWidth="6" opacity="0.7" />
		</pattern>
	</defs>
);

// ---------- Objetos realistas ----------
export const Fridge: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} filter="url(#shadow)">
		<rect x={0} y={0} width={200} height={440} rx={18} fill="url(#metal)" />
		<rect x={0} y={150} width={200} height={6} fill="#9AA7B4" />
		<rect x={168} y={40} width={10} height={80} rx={5} fill="#8794A2" />
		<rect x={168} y={190} width={10} height={130} rx={5} fill="#8794A2" />
		<rect x={6} y={6} width={18} height={428} rx={8} fill="#fff" opacity={0.35} />
	</g>
);

export const Lamp: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
	<g transform={`translate(${x},${y})`}>
		<circle cx={0} cy={-120} r={190} fill="url(#lampGlow)" opacity={on} />
		<g filter="url(#shadow)">
			<path d="M-70,-150 L70,-150 L45,-230 L-45,-230 Z" fill={interpolateColors(on, [0, 1], ['#5B5F66', '#F6E7C4'])} />
			<rect x={-5} y={-150} width={10} height={130} fill="#8B6B4A" />
			<ellipse cx={0} cy={-15} rx={50} ry={14} fill="#6E5236" />
		</g>
	</g>
);

export const Router: React.FC<{x: number; y: number; on: number; s?: number}> = ({x, y, on, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} filter="url(#shadow)">
		<rect x={-14} y={-90} width={9} height={70} rx={4} fill="#2B2F36" transform="rotate(-10 -10 -20)" />
		<rect x={70} y={-90} width={9} height={70} rx={4} fill="#2B2F36" transform="rotate(10 74 -20)" />
		<rect x={-30} y={-28} width={140} height={34} rx={10} fill="#1F232A" />
		{[0, 1, 2, 3].map((i) => (
			<circle key={i} cx={-6 + i * 20} cy={-11} r={4} fill={on > 0.5 ? C.ac : '#3A3F47'} />
		))}
	</g>
);

export const Battery: React.FC<{
	x: number;
	y: number;
	kind: 'li' | 'pb' | 'neutral';
	s?: number;
	label?: boolean;
}> = ({x, y, kind, s = 1, label = true}) => {
	const W = 300;
	const H = 210;
	const caseFill = kind === 'pb' ? 'url(#pbCase)' : 'url(#liCase)';
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} filter="url(#shadow)">
			{/* terminales */}
			<rect x={40} y={-34} width={40} height={30} rx={6} fill="#C8323A" />
			<rect x={220} y={-34} width={40} height={30} rx={6} fill="#222" />
			<text x={60} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#C8323A">
				+
			</text>
			<text x={240} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#9FB3C8">
				−
			</text>
			{/* tapa */}
			<rect x={-6} y={-8} width={W + 12} height={36} rx={10} fill={kind === 'pb' ? '#2B2B2B' : 'url(#lid)'} />
			{kind === 'pb' &&
				[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={30 + i * 48} cy={10} r={9} fill="#151515" stroke="#444" strokeWidth={2} />)}
			{/* cuerpo */}
			<rect x={0} y={24} width={W} height={H} rx={14} fill={caseFill} />
			<rect x={8} y={30} width={14} height={H - 14} rx={6} fill="#fff" opacity={0.12} />
			{label && (
				<g>
					<rect x={34} y={70} width={W - 68} height={118} rx={8} fill={kind === 'pb' ? '#E9E3D3' : '#E8F0F8'} />
					<text x={W / 2} y={114} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#1A2533">
						{kind === 'pb' ? 'PLOMO-ÁCIDO' : kind === 'li' ? 'LiFePO4' : 'BATERÍA'}
					</text>
					<text x={W / 2} y={158} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#3A4A5C">
						{kind === 'pb' ? '12 V · 100 Ah' : kind === 'li' ? '12,8 V · 100 Ah' : '12 V · 100 Ah'}
					</text>
				</g>
			)}
		</g>
	);
};

// Barra de estado de carga con zona prohibida
const SocBar: React.FC<{
	x: number;
	y: number;
	w: number;
	soc: number; // 0..1
	limit?: number; // 0..1 (nivel mínimo permitido)
	limitOpacity?: number;
	color: string;
}> = ({x, y, w, soc, limit = 0, limitOpacity = 0, color}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={0} y={0} width={w} height={34} rx={17} fill="#0B1622" stroke="#2C4560" strokeWidth={3} />
		<rect x={3} y={3} width={Math.max(0, (w - 6) * soc)} height={28} rx={14} fill={color} />
		<g opacity={limitOpacity}>
			<rect x={3} y={3} width={(w - 6) * limit} height={28} rx={14} fill="url(#hatch)" />
			<line x1={3 + (w - 6) * limit} y1={-12} x2={3 + (w - 6) * limit} y2={46} stroke={C.alert} strokeWidth={5} />
		</g>
	</g>
);

export const Inverter: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x},${y})`} filter="url(#shadow)">
		<rect x={0} y={0} width={220} height={280} rx={20} fill="url(#inv)" />
		<rect x={30} y={34} width={160} height={70} rx={8} fill="#0B1622" />
		<text x={110} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.ac}>
			INVERSOR
		</text>
		{[0, 1, 2].map((i) => (
			<rect key={i} x={40} y={140 + i * 26} width={140} height={10} rx={5} fill="#A9B6C3" />
		))}
	</g>
);

// ---------- Escena: habitación ----------
const Room: React.FC<{f: number; dark: number}> = ({f, dark}) => {
	const buildings = [
		[130, 820, 60, 160],
		[195, 780, 70, 200],
		[270, 840, 55, 140],
		[330, 800, 80, 180],
	];
	return (
		<g>
			<rect x={0} y={600} width={1080} height={760} fill="url(#wall)" />
			<rect x={0} y={1300} width={1080} height={360} fill="url(#floor)" />
			{/* ventana */}
			<g>
				<rect x={110} y={700} width={320} height={300} rx={10} fill="url(#sky)" stroke="#C9D4DF" strokeWidth={10} />
				<circle cx={370} cy={760} r={26} fill="#E9EEF7" />
				<circle cx={370} cy={760} r={140} fill="url(#moon)" />
				{buildings.map(([bx, by, bw, bh], i) => (
					<g key={i}>
						<rect x={bx} y={by} width={bw} height={bh + 20} fill="#0E1A2B" />
						{Array.from({length: 8}).map((_, k) => {
							const wx = bx + 10 + (k % 2) * (bw / 2);
							const wy = by + 14 + Math.floor(k / 2) * 34;
							const lit = ((i * 7 + k * 3) % 5) !== 0;
							return (
								<rect
									key={k}
									x={wx}
									y={wy}
									width={bw / 2 - 18}
									height={14}
									fill="#FFD86B"
									opacity={lit ? 1 - dark : 0}
								/>
							);
						})}
					</g>
				))}
				<line x1={270} y1={700} x2={270} y2={1000} stroke="#C9D4DF" strokeWidth={8} />
			</g>
			{/* repisa */}
			<rect x={80} y={1160} width={440} height={22} rx={6} fill="#8B6B4A" filter="url(#shadow)" />
			<Lamp x={190} y={1160} on={1 - dark} />
			<Router x={360} y={1160} on={1 - dark} />
			<Fridge x={640} y={860} />
			{/* luz ambiente y oscuridad */}
			<rect x={0} y={600} width={1080} height={1060} fill="#FFD9A0" opacity={0.06 * (1 - dark)} />
			<rect x={0} y={600} width={1080} height={1060} fill="#02060E" opacity={0.62 * dark} />
			<circle cx={270} cy={1000} r={260} fill="url(#moon)" opacity={dark} />
		</g>
	);
};

// Anillo de foco + etiqueta
const Spot: React.FC<{x: number; y: number; r: number; label: string; t: number}> = ({x, y, r, label, t}) => {
	if (t <= 0.01) return null;
	return (
		<g opacity={Math.min(1, t)}>
			<circle cx={x} cy={y} r={r * (0.85 + 0.15 * t)} fill="none" stroke={C.sun} strokeWidth={5} strokeDasharray="12 10" />
			<g transform={`translate(${x},${y + r + 40})`}>
				<rect x={-95} y={-30} width={190} height={56} rx={28} fill={C.sun} />
				<text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.bgDay}>
					{label}
				</text>
			</g>
		</g>
	);
};

// ---------- Fila de consumo ----------
const LoadRow: React.FC<{
	f: number;
	fps: number;
	y: number;
	start: number;
	icon: React.ReactNode;
	name: string;
	calc: string;
	wh: number;
}> = ({f, fps, y, start, icon, name, calc, wh}) => {
	const s = spring({frame: f - start, fps, config: {damping: 14}});
	const bar = interpolate(f, [start + 8, start + 36], [0, wh / 367], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<g transform={`translate(0,${y})`} opacity={s}>
			<rect x={70} y={-80} width={860} height={150} rx={22} fill="#13283E" filter="url(#shadow)" />
			<g transform="translate(150,0)">{icon}</g>
			<text x={240} y={-22} fontFamily={FONT} fontWeight={700} fontSize={34} fill={C.text}>
				{name}
			</text>
			<text x={240} y={16} fontFamily={FONT} fontWeight={500} fontSize={28} fill={C.muted}>
				{calc}
			</text>
			<rect x={240} y={32} width={480} height={16} rx={8} fill="#0B1622" />
			<rect x={240} y={32} width={480 * bar} height={16} rx={8} fill={C.sun} />
			<text x={905} y={0} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={42} fill={C.sun}>
				{Math.round(bar * 367)} Wh
			</text>
		</g>
	);
};

// Línea de cálculo
const CalcLine: React.FC<{x: number; y: number; t: number; text: string; color?: string}> = ({x, y, t, text, color = C.text}) => (
	<text
		x={x}
		y={y + (1 - Math.min(1, t)) * 14}
		textAnchor="middle"
		fontFamily={FONT}
		fontWeight={700}
		fontSize={30}
		fill={color}
		opacity={Math.min(1, t)}
	>
		{text}
	</text>
);

// ---------- Composición ----------
export const Ep2Baterias: React.FC<{withAudio?: boolean}> = ({withAudio = false}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sp = (start: number, damping = 13) => spring({frame: f - start, fps, config: {damping}});

	// 0–1: habitación
	const dark = interpolate(f, [fr(SUB.blackout), fr(SUB.blackout) + 4], [0, 1], clamp);
	const flicker = f >= fr(SUB.blackout) - 6 && f < fr(SUB.blackout) + 2 ? (Math.floor(f / 2) % 2 ? 0.5 : 0) : 0;
	const roomOp = win(f, -10, S[2] + 8, 10);

	// 2–3: batería con pregunta / etiqueta
	const qOp = win(f, S[2], S[4], 10);
	const labelZoom = 1.5;
	const markT = interpolate(f, [S[3] + 30, S[3] + 55], [0, 1], clamp);

	// 4–5: consumo
	const consOp = win(f, S[4], S[6], 10);
	const totalT = interpolate(f, [S[5], S[5] + 15], [0, 757], clamp);
	const lossT = interpolate(f, [S[5] + 25, S[5] + 50], [757, 833], clamp);
	const showLoss = f >= S[5] + 20;

	// 6: no se vacía hasta el fondo
	const drainOp = win(f, S[6], S[7], 10);
	const drainSoc = interpolate(f, [S[6] + 15, S[6] + 120], [1, 0.12], {...clamp, easing: Easing.inOut(Easing.quad)});
	const stopT = interpolate(f, [S[6] + 100, S[6] + 120], [0, 1], clamp);

	// 7–9: plomo vs litio y resultado
	const cmpOp = win(f, S[7], S[10], 10);
	const pbSoc = interpolate(f, [S[7] + 20, S[7] + 110], [1, 0.5], {...clamp, easing: Easing.out(Easing.cubic)});
	const pbLimit = interpolate(f, [S[7] + 90, S[7] + 110], [0, 1], clamp);
	const liIn = sp(S[8]);
	const liSoc = interpolate(f, [S[8] + 5, S[8] + 45], [1, 0.2], {...clamp, easing: Easing.out(Easing.cubic)});
	const liLimit = interpolate(f, [S[8] + 35, S[8] + 45], [0, 1], clamp);
	const una = sp(fr(SUB.litioUna), 11);
	const dos = sp(fr(SUB.plomoDos), 11);
	const sameLabel = win(f, S[9], fr(SUB.need), 8);
	const needChip = win(f, fr(SUB.need), S[10], 8);
	const calcIn = interpolate(f, [fr(SUB.etiqueta) - 8, fr(SUB.etiqueta)], [0, 1], clamp);

	// 10: arranque de la refri
	const invOp = win(f, S[10], S[11], 10);
	const draw = interpolate(f, [S[10] + 20, S[10] + 110], [0, 1], clamp);

	// 11: tres sistemas
	const sysOp = win(f, S[11], TOTAL_FRAMES + 20, 10);

	// curva de potencia: base baja, pico de arranque, estable
	const curve = (t: number) => {
		if (t < 0.25) return 0.08;
		if (t < 0.3) return interpolate(t, [0.25, 0.3], [0.08, 0.82]);
		if (t < 0.42) return interpolate(t, [0.3, 0.42], [0.82, 0.28]);
		return 0.28 + Math.sin(t * 30) * 0.01;
	};
	const chart = {x: 110, y: 1130, w: 790, h: 260};
	const pts: string[] = [];
	for (let i = 0; i <= 120 * draw; i++) {
		const t = i / 120;
		pts.push(`${chart.x + t * chart.w},${chart.y + chart.h - curve(t) * chart.h}`);
	}

	return (
		<AbsoluteFill style={{backgroundColor: C.bgDay}}>
			{withAudio && <Audio src={staticFile('voz-ep2-pausa.mp3')} />}
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
				<Defs />

				{/* 0–1 · Habitación en apagón */}
				<g opacity={roomOp}>
					<Room f={f} dark={dark} />
					<g opacity={win(f, fr(SUB.blackout) + 10, S[1] + 40, 8)} transform={`translate(810,700) scale(${sp(fr(SUB.blackout) + 10)})`}>
						<circle r={78} fill="#0B1622" stroke={C.sun} strokeWidth={6} filter="url(#shadow)" />
						<text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={60} fill={C.sun}>
							8 h
						</text>
					</g>
					<Spot x={740} y={1080} r={170} label="Comida" t={f >= S[1] ? sp(fr(SUB.comida)) : 0} />
					<Spot x={190} y={1020} r={110} label="Luz" t={f >= S[1] ? sp(fr(SUB.luz)) : 0} />
					<Spot x={400} y={1110} r={80} label="Internet" t={f >= S[1] ? sp(fr(SUB.internet)) : 0} />
				</g>

				{/* 2–3 · ¿Cuánta batería? → la etiqueta */}
				<g opacity={qOp}>
					<g transform={`translate(540,1060) scale(${labelZoom * sp(S[2])}) translate(-150,-120)`}>
						<Battery x={0} y={0} kind="neutral" />
					</g>
					<g opacity={interpolate(f, [S[2], S[2] + 10, S[3], S[3] + 10], [0, 1, 1, 0], clamp)}>
						<circle cx={800} cy={830} r={70} fill={C.ac} filter="url(#shadow)" />
						<text x={800} y={862} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill={C.bgDay}>
							?
						</text>
					</g>
					<g opacity={markT} transform={`translate(100,${1320})`}>
						<rect x={0} y={0} width={820} height={92} rx={18} fill="#E8F0F8" filter="url(#shadow)" />
						<rect x={16} y={14} width={788 * markT} height={64} rx={10} fill={C.sun} opacity={0.65} />
						<text x={410} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#1A2533">
							¿Hasta cuánto se puede descargar?
						</text>
					</g>
				</g>

				{/* 4–5 · Consumo */}
				<g opacity={consOp}>
					<LoadRow
						f={f}
						fps={fps}
						y={790}
						start={S[4] + 20}
						icon={<g transform="scale(0.32) translate(-100,-220)"><Fridge x={0} y={0} /></g>}
						name="Refrigeradora"
						calc="402 kWh/año ÷ 365 × 8/24"
						wh={367}
					/>
					<LoadRow
						f={f}
						fps={fps}
						y={965}
						start={S[4] + 60}
						icon={
							<g>
								<circle cx={0} cy={-12} r={30} fill="#FFD86B" />
								<rect x={-14} y={16} width={28} height={22} rx={4} fill="#9FB3C8" />
							</g>
						}
						name="4 bombillos LED"
						calc="4 × 9 W × 8 h"
						wh={288}
					/>
					<LoadRow
						f={f}
						fps={fps}
						y={1140}
						start={S[4] + 100}
						icon={<Router x={-40} y={20} on={1} s={0.75} />}
						name="Router + módem"
						calc="12,7 W × 8 h"
						wh={102}
					/>
					<g opacity={interpolate(f, [S[5], S[5] + 10], [0, 1], clamp)}>
						<text x={90} y={1300} fontFamily={FONT} fontWeight={700} fontSize={34} fill={C.muted}>
							Total
						</text>
						<text x={420} y={1302} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={50} fill={C.text}>
							{Math.round(totalT)} Wh
						</text>
						<g opacity={showLoss ? 1 : 0}>
							<text x={90} y={1360} fontFamily={FONT} fontWeight={600} fontSize={30} fill={C.muted}>
								+10 % pérdidas del inversor
							</text>
							<text x={905} y={1340} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={78} fill={C.sun}>
								≈ {Math.round(lossT)} Wh
							</text>
						</g>
					</g>
				</g>

				{/* 6 · No se vacía hasta el fondo */}
				<g opacity={drainOp}>
					<g transform={`translate(540,860) scale(${sp(S[6])})`}>
						<Battery x={-150} y={0} kind="neutral" s={1} />
					</g>
					<SocBar x={190} y={1180} w={700} soc={drainSoc} limit={0.12} limitOpacity={stopT} color={interpolateColors(drainSoc, [0.12, 0.5, 1], [C.alert, C.sun, C.ac])} />
					<g opacity={stopT}>
						<text x={190} y={1290} fontFamily={FONT} fontWeight={800} fontSize={40} fill={C.alert}>
							✕ No hasta el fondo
						</text>
					</g>
				</g>

				{/* 7–9 · Plomo vs litio */}
				<g opacity={cmpOp}>
					{/* plomo */}
					<g opacity={sp(S[7])}>
						<g opacity={dos} transform={`translate(${130 + 40 * dos},${830 - 40 * dos})`}>
							<Battery x={0} y={0} kind="pb" s={0.95} label={false} />
						</g>
						<Battery x={100} y={850} kind="pb" s={0.95} />
						<SocBar x={100} y={1110} w={285} soc={pbSoc} limit={0.5} limitOpacity={pbLimit} color={C.sun} />
						<text x={242} y={1205} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.text} opacity={1 - calcIn}>
							Usas el 50 %
						</text>
					</g>
					{/* litio */}
					<g opacity={liIn}>
						<Battery x={560} y={850} kind="li" s={0.95} />
						<SocBar x={560} y={1110} w={285} soc={liSoc} limit={0.2} limitOpacity={liLimit} color={C.ac} />
						<text x={702} y={1205} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.text} opacity={1 - calcIn}>
							Usas el 80 %
						</text>
					</g>
					{/* misma etiqueta */}
					<g opacity={sameLabel}>
						<rect x={330} y={760} width={300} height={60} rx={30} fill={C.sun} />
						<text x={480} y={801} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.bgDay}>
							Ambas: 100 Ah
						</text>
					</g>
					{/* necesitas */}
					<g opacity={needChip}>
						<rect x={250} y={760} width={480} height={60} rx={30} fill={C.text} />
						<text x={490} y={801} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.bgDay}>
							Necesitas ≈ 833 Wh útiles
						</text>
					</g>
					{/* cálculo paso a paso */}
					<CalcLine x={242} y={1200} t={sp(fr(SUB.etiqueta))} text="12 V × 100 Ah = 1200 Wh" />
					<CalcLine x={242} y={1245} t={sp(fr(SUB.plomoUtil))} text="útil al 50 %: 600 Wh" />
					<CalcLine x={242} y={1290} t={sp(fr(SUB.plomoCmp))} text="600 < 833  ✕" color={C.alert} />
					<CalcLine x={242} y={1335} t={dos} text="2 baterías: 1200 Wh  ✓" color={C.ac} />
					<CalcLine x={702} y={1200} t={sp(fr(SUB.etiqueta) + 6)} text="12,8 V × 100 Ah = 1280 Wh" />
					<CalcLine x={702} y={1245} t={sp(fr(SUB.litioUtil))} text="útil al 80 %: 1024 Wh" />
					<CalcLine x={702} y={1290} t={una} text="1024 ≥ 833  ✓" color={C.ac} />
					<g opacity={una} transform={`translate(702,1420) scale(${una})`}>
						<text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={84} fill={C.ac}>
							× 1
						</text>
					</g>
					<g opacity={dos} transform={`translate(242,1420) scale(${dos})`}>
						<text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={84} fill={C.sun}>
							× 2
						</text>
					</g>
				</g>

				{/* 10 · Arranque de la refri */}
				<g opacity={invOp}>
					<g transform={`scale(${0.8}) translate(140,1040)`} opacity={sp(S[10])}>
						<Inverter x={0} y={0} />
					</g>
					<line x1={300} y1={940} x2={640} y2={940} stroke="#2C4560" strokeWidth={10} strokeLinecap="round" />
					<g transform="scale(0.55) translate(1180,1500)" opacity={sp(S[10] + 8)}>
						<Fridge x={0} y={0} />
					</g>
					{/* gráfico */}
					<rect x={chart.x - 20} y={chart.y - 30} width={chart.w + 40} height={chart.h + 80} rx={20} fill="#0B1622" />
					<line
						x1={chart.x}
						x2={chart.x + chart.w}
						y1={chart.y + chart.h - 0.95 * chart.h}
						y2={chart.y + chart.h - 0.95 * chart.h}
						stroke={C.ac}
						strokeWidth={4}
						strokeDasharray="14 10"
						opacity={draw > 0.4 ? 1 : 0}
					/>
					<text x={chart.x + chart.w} y={chart.y - 4} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={26} fill={C.ac} opacity={draw > 0.4 ? 1 : 0}>
						capacidad del inversor
					</text>
					<polyline points={pts.join(' ')} fill="none" stroke={C.sun} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
					<g opacity={draw > 0.35 ? 1 : 0}>
						<text x={chart.x + 0.31 * chart.w + 16} y={chart.y + chart.h - 0.82 * chart.h + 10} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.sun}>
							pico de arranque
						</text>
					</g>
					<text x={chart.x} y={chart.y + chart.h + 36} fontFamily={FONT} fontWeight={600} fontSize={24} fill={C.muted}>
						Potencia de la refri en el tiempo (ilustrativo)
					</text>
				</g>

				{/* 11 · Tres sistemas */}
				<g opacity={sysOp}>
					{[
						{t: 'Conectado\na la red', x: 90, d: 0},
						{t: 'Aislado', x: 370, d: 12},
						{t: 'Híbrido', x: 650, d: 24},
					].map(({t, x, d}) => {
						const s = sp(S[11] + 10 + d);
						return (
							<g key={t} opacity={s} transform={`translate(${x},${860 + (1 - s) * 40})`}>
								<rect x={0} y={0} width={260} height={420} rx={24} fill="#13283E" filter="url(#shadow)" />
								<g transform="translate(130,140)">
									<path d="M-70,0 L0,-60 L70,0 Z" fill="#C9D4DF" />
									<rect x={-55} y={0} width={110} height={70} fill={C.house} />
									<rect x={-60} y={-52} width={50} height={26} fill="#2E6BC0" transform="skewX(-15)" />
								</g>
								{t.split('\n').map((line, i) => (
									<text key={i} x={130} y={270 + i * 38} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.text}>
										{line}
									</text>
								))}
								<g transform="translate(130,375)">
									<circle r={30} fill="#2C4560" />
									<text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={C.sun}>
										?
									</text>
								</g>
							</g>
						);
					})}
				</g>
			</svg>

			<AbsoluteFill style={{backgroundColor: '#fff', opacity: flicker * 0.4}} />

			{/* Textos */}
			<Caption from={0} to={S[1]} kicker="APAGÓN" kickerColor={C.alert} title="8 horas sin luz." />
			<Caption from={S[1]} to={S[2]} title="Solo quieres tres cosas." sub="Comida fría, luz e internet." />
			<Caption from={S[2]} to={S[3]} title="¿Cuánta batería necesitas?" />
			<Caption from={S[3]} to={S[4]} title="Depende de algo que casi nadie revisa." />
			<Caption from={S[4]} to={S[6]} kicker="1 · SUMA EL CONSUMO" kickerColor={C.sun} title="Energía = potencia × horas" />
			<Caption
				from={S[6]}
				to={S[7]}
				kicker="LO QUE CASI NADIE REVISA"
				kickerColor={C.alert}
				title="Una batería no se vacía hasta el fondo."
			/>
			<Caption
				from={S[7]}
				to={S[8]}
				kicker="PLOMO-ÁCIDO"
				kickerColor={C.sun}
				title="Solo hasta la mitad."
				sub="Si la descargas más, se desgasta mucho más rápido."
			/>
			<Caption from={S[8]} to={S[9]} kicker="LITIO (LiFePO4)" kickerColor={C.ac} title="Hasta un 80 % o más." />
			<Caption from={S[9]} to={S[10]} kicker="RESULTADO" kickerColor={C.ac} title="Misma etiqueta, distinto número de baterías." />
			<Caption
				from={S[10]}
				to={S[11]}
				kicker="OJO"
				kickerColor={C.alert}
				title="El inversor debe aguantar el arranque de la refri."
			/>
			<Caption
				from={S[11]}
				to={TOTAL_FRAMES}
				kicker="PARTE 3"
				kickerColor={C.ac}
				title="3 formas de armar el sistema."
				sub="No todas te dan luz en un apagón."
			/>
			{f >= fr(SUB.cta) && (
				<div
					style={{
						position: 'absolute',
						top: 1330,
						left: 70,
						padding: '22px 36px',
						borderRadius: 999,
						backgroundColor: C.sun,
						color: C.bgDay,
						fontFamily: FONT,
						fontSize: 44,
						fontWeight: 800,
						opacity: interpolate(f, [fr(SUB.cta), fr(SUB.cta) + 10], [0, 1], clamp),
						transform: `scale(${spring({frame: f - fr(SUB.cta), fps, config: {damping: 10}})})`,
						transformOrigin: 'left center',
					}}
				>
					Sígueme para la parte 3 →
				</div>
			)}

			<div
				style={{
					position: 'absolute',
					top: 300,
					left: 70,
					fontFamily: FONT,
					fontSize: 28,
					fontWeight: 600,
					color: C.muted,
					letterSpacing: 1,
				}}
			>
				@mildred.linkimer
			</div>
		</AbsoluteFill>
	);
};
