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
} from 'remotion';
import {C, FONT, Caption} from './SolarRed';
import {Defs, Battery, Inverter} from './Ep2Baterias';

/*
 * Episodio 3 — ¿Cuál sigue encendida? (conectado a la red, aislado, híbrido)
 * Fuentes en plan-ep3.md. Tiempos sincronizados con public/voz-ep3.mp3
 * (pausas detectadas con ffmpeg + alineación por sílabas).
 */
export const K3 = {
	blackout: 1.6, // "Se va la luz"
	q: 3.14, // ¿Cuál sigue encendida?
	c1: 4.55, // La primera…
	c1off: 7.0, // Se apaga.
	c1ref: 8.12, // Ya te conté…
	c2: 10.07, // La segunda es aislada…
	c2ok: 12.74, // Todo sale de… no la afecta
	c2days: 17.06, // Eso sí… varios días nublados
	c2gen: 20.3, // …generador de respaldo
	c3: 22.47, // La tercera es híbrida…
	c3sep: 25.6, // …inversor que puede separarse de la red
	c3ok: 28.27, // Esa sigue encendida.
	tw: 29.83, // Y aquí está lo que casi nadie sabe:
	twBat: 32.1, // tener batería no garantiza…
	twCfg: 34.4, // Si el sistema no está configurado…
	twCirc: 38.34, // Y aunque lo esté…
	ask: 43.06, // Antes de comprar, pregunta…
	next: 47.23, // Parte cuatro…
	cta: 47.9,
	end: 52.5,
};
const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
export const EP3_FRAMES = fr(K3.end);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const win = (f: number, a: number, b: number, d = 10) => interpolate(f, [a, a + d, b - d, b], [0, 1, 1, 0], clamp);

// ---------- utilidades de flujo ----------
type Pt = [number, number];
const len = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const at = (pts: Pt[], t: number): Pt => {
	let d = t * len(pts);
	for (let i = 1; i < pts.length; i++) {
		const a = pts[i - 1];
		const b = pts[i];
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
		if (d <= L) return [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L];
		d -= L;
	}
	return pts[pts.length - 1];
};
const path = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
const Wire: React.FC<{pts: Pt[]}> = ({pts}) => (
	<path d={path(pts)} stroke="#2C4560" strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
);
const Flow: React.FC<{pts: Pt[]; f: number; on: number; color: string; reverse?: boolean}> = ({pts, f, on, color, reverse}) => {
	if (on <= 0.01) return null;
	const L = len(pts);
	return (
		<g opacity={on}>
			{Array.from({length: 6}).map((_, i) => {
				let t = ((f * 6) / L + i / 6) % 1;
				if (reverse) t = 1 - t;
				const [x, y] = at(pts, t);
				return <circle key={i} cx={x} cy={y} r={7} fill={color} />;
			})}
		</g>
	);
};

// ---------- ilustraciones ----------
const HouseExt: React.FC<{x: number; y: number; w: number; lit: number; panels?: boolean}> = ({x, y, w, lit, panels = true}) => {
	const h = w * 0.62;
	const win = interpolateColors(lit, [0, 1], ['#1C2633', '#FFD86B']);
	return (
		<g transform={`translate(${x},${y})`}>
			<ellipse cx={0} cy={-h * 0.4} rx={w * 0.9} ry={h * 0.9} fill="#FFD86B" opacity={0.07 * lit} />
			<g filter="url(#shadow)">
				<path d={`M${-w * 0.58},${-h} L0,${-h - w * 0.42} L${w * 0.58},${-h} Z`} fill="#8C99A8" />
				<rect x={-w / 2} y={-h} width={w} height={h} fill="#DCE3EA" />
			</g>
			{panels && (
				<g transform={`translate(${-w * 0.42},${-h - 6}) rotate(-36)`}>
					<rect x={0} y={-w * 0.13} width={w * 0.42} height={w * 0.13} rx={3} fill="#2E6BC0" stroke="#8FB8E8" strokeWidth={2} />
					<line x1={w * 0.14} y1={-w * 0.13} x2={w * 0.14} y2={0} stroke="#8FB8E8" strokeWidth={2} />
					<line x1={w * 0.28} y1={-w * 0.13} x2={w * 0.28} y2={0} stroke="#8FB8E8" strokeWidth={2} />
				</g>
			)}
			<rect x={-w * 0.36} y={-h * 0.72} width={w * 0.22} height={h * 0.3} rx={4} fill={win} />
			<rect x={w * 0.14} y={-h * 0.72} width={w * 0.22} height={h * 0.3} rx={4} fill={win} />
			<rect x={-w * 0.08} y={-h * 0.42} width={w * 0.16} height={h * 0.42} rx={3} fill="#6E7B8A" />
		</g>
	);
};

const Tower: React.FC<{x: number; y: number; s?: number; down: number}> = ({x, y, s = 1, down}) => {
	const col = interpolateColors(down, [0, 1], [C.grid, C.alert]);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<path
				d="M-45,0 L-12,-290 L12,-290 L45,0 M-30,-130 L30,-130 M-20,-210 L20,-210 M-60,-260 L60,-260 M-50,-230 L50,-230 M-36,-130 L22,-210 M36,-130 L-22,-210"
				stroke={col}
				strokeWidth={7}
				fill="none"
				strokeLinejoin="round"
			/>
			<g opacity={down} transform={`translate(0,-170) scale(${0.6 + 0.4 * down})`}>
				<circle r={46} fill={C.alert} />
				<path d="M-19,-19 L19,19 M19,-19 L-19,19" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
			</g>
		</g>
	);
};

const Generator: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} filter="url(#shadow)">
		<rect x={-80} y={-110} width={160} height={110} rx={12} fill="#C9472E" />
		<rect x={-60} y={-90} width={80} height={50} rx={6} fill="#2A2F36" />
		{[0, 1, 2, 3].map((i) => (
			<rect key={i} x={-55 + i * 18} y={-84} width={8} height={38} rx={3} fill="#4A525C" />
		))}
		<circle cx={45} cy={-65} r={14} fill="#2A2F36" />
		<rect x={-85} y={-6} width={170} height={10} rx={4} fill="#2A2F36" />
	</g>
);

const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<circle cx={-26} cy={6} r={24} fill="#9FB3C8" />
		<circle cx={6} cy={-8} r={32} fill="#B9C8D8" />
		<circle cx={36} cy={8} r={22} fill="#9FB3C8" />
		<rect x={-50} y={6} width={108} height={26} rx={13} fill="#9FB3C8" />
	</g>
);

const Badge: React.FC<{x: number; y: number; ok: boolean | null; t: number; s?: number}> = ({x, y, ok, t, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s * (0.7 + 0.3 * Math.min(1, t))})`} opacity={Math.min(1, t)}>
		<circle r={30} fill={ok === null ? '#2C4560' : ok ? C.ac : C.alert} />
		<text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={ok === null ? C.sun : C.bgDay}>
			{ok === null ? '?' : ok ? '✓' : '✕'}
		</text>
	</g>
);

// ---------- Composición ----------
export const Ep3Sistemas: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sp = (s: number, damping = 13) => spring({frame: f - fr(s), fps, config: {damping}});
	const W = (a: number, b: number) => win(f, fr(a), fr(b), 10);

	// gancho
	const hookOp = W(-1, K3.c1 + 0.3);
	const bo = interpolate(f, [fr(K3.blackout), fr(K3.blackout) + 4], [0, 1], clamp);
	const flicker = f >= fr(K3.blackout) - 6 && f < fr(K3.blackout) + 2 ? (Math.floor(f / 2) % 2 ? 0.35 : 0) : 0;

	// fila de estado (casas 1-3)
	const rowOp = W(K3.c1, K3.tw + 0.3);
	const st1 = f >= fr(K3.c1off);
	const st2 = f >= fr(K3.c2ok);
	const st3 = f >= fr(K3.c3ok);
	const focus = f < fr(K3.c2) ? 0 : f < fr(K3.c3) ? 1 : 2;

	// casa 1
	const c1Op = W(K3.c1, K3.c2);
	const c1down = interpolate(f, [fr(K3.c1off) - 10, fr(K3.c1off)], [0, 1], clamp);
	// casa 2
	const c2Op = W(K3.c2, K3.c3);
	// casa 3
	const c3Op = W(K3.c3, K3.tw);
	const c3down = interpolate(f, [fr(K3.c3sep) - 8, fr(K3.c3sep) + 4], [0, 1], clamp);
	// giro
	const twOp = W(K3.tw, K3.twCirc);
	const cfgT = sp(K3.twCfg);
	const circOp = W(K3.twCirc, K3.ask);
	const askOp = W(K3.ask, K3.next);
	const nextOp = W(K3.next, K3.end + 1);

	// geometría escena de detalle
	const HX = 330; // casa
	const HY = 1330;
	const IX = 560; // inversor (esquina superior izquierda, escala 0.55)
	const IY = 1150;
	const pvToInv: Pt[] = [[250, 1080], [250, 1100], [620, 1100], [620, 1150]];
	const invToHouse: Pt[] = [[620, 1305], [620, 1380], [460, 1380], [460, 1300]];
	const houseToGrid: Pt[] = [[460, 1380], [860, 1380], [860, 1330]];
	const batToInv: Pt[] = [[740, 1250], [700, 1250], [700, 1230], [681, 1230]];

	return (
		<AbsoluteFill style={{backgroundColor: C.bgDay}}>
			{withAudio && <Audio src={staticFile('voz-ep3.mp3')} />}
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
				<Defs />
				{/* cielo nocturno */}
				<rect x={0} y={640} width={1080} height={900} fill="url(#sky)" opacity={0.55} />
				{Array.from({length: 26}).map((_, i) => (
					<circle key={i} cx={(i * 151) % 1040 + 20} cy={680 + ((i * 97) % 300)} r={1.5 + (i % 3)} fill="#fff" opacity={0.25 + ((i * 7) % 10) / 20} />
				))}
				<rect x={0} y={1400} width={1080} height={260} fill="#0A1420" />

				{/* GANCHO: tres casas */}
				<g opacity={hookOp}>
					{[215, 505, 795].map((x, i) => (
						<g key={i}>
							<HouseExt x={x} y={1330} w={230} lit={1 - bo} />
							<Badge x={x} y={980} ok={null} t={sp(K3.q + i * 0.15)} />
						</g>
					))}
				</g>

				{/* FILA DE ESTADO */}
				<g opacity={rowOp}>
					{[
						{x: 230, l: 'Red', ok: st1 ? false : null, t: st1 ? sp(K3.c1off) : 1},
						{x: 505, l: 'Aislada', ok: st2 ? true : null, t: st2 ? sp(K3.c2ok) : 1},
						{x: 780, l: 'Híbrida', ok: st3 ? true : null, t: st3 ? sp(K3.c3ok) : 1},
					].map(({x, l, ok, t}, i) => (
						<g key={l} opacity={focus === i ? 1 : 0.45}>
							<rect x={x - 115} y={690} width={230} height={96} rx={20} fill="#13283E" stroke={focus === i ? C.sun : 'none'} strokeWidth={3} />
							<text x={x - 30} y={750} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.text}>
								{l}
							</text>
							<Badge x={x + 70} y={738} ok={ok} t={t} s={0.85} />
						</g>
					))}
				</g>

				{/* CASA 1: conectada a la red */}
				<g opacity={c1Op}>
					<Wire pts={pvToInv} />
					<Wire pts={invToHouse} />
					<Wire pts={houseToGrid} />
					<Flow pts={pvToInv} f={f} on={1 - c1down} color={C.dc} />
					<Flow pts={invToHouse} f={f} on={1 - c1down} color={C.ac} />
					<HouseExt x={HX} y={HY} w={300} lit={1 - c1down} />
					<g transform={`translate(${IX},${IY}) scale(0.55)`}>
						<Inverter x={0} y={0} />
					</g>
					<text x={620} y={1135} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={c1down > 0.5 ? C.alert : C.ac}>
						{c1down > 0.5 ? 'OFF' : 'ON'}
					</text>
					<Tower x={860} y={1330} s={0.9} down={c1down} />
					<g opacity={sp(K3.c1ref)} transform="translate(540,900)">
						<rect x={-260} y={-34} width={520} height={60} rx={30} fill="#13283E" stroke={C.alert} strokeWidth={3} />
						<text y={7} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={C.text}>
							Parte 1: protección anti-isla
						</text>
					</g>
				</g>

				{/* CASA 2: aislada */}
				<g opacity={c2Op}>
					<Wire pts={pvToInv} />
					<Wire pts={invToHouse} />
					<Wire pts={batToInv} />
					<Flow pts={pvToInv} f={f} on={f >= fr(K3.c2ok) ? 1 : 0} color={C.dc} />
					<Flow pts={invToHouse} f={f} on={1} color={C.ac} />
					<Flow pts={batToInv} f={f} on={f >= fr(K3.c2ok) ? 1 : 0} color={C.dc} />
					<HouseExt x={HX} y={HY} w={300} lit={1} />
					<g transform={`translate(${IX},${IY}) scale(0.55)`}>
						<Inverter x={0} y={0} />
					</g>
					<g transform="translate(740,1180) scale(0.5)">
						<Battery x={0} y={0} kind="li" label={false} />
					</g>
					<g transform="translate(740,1255) scale(0.5)">
						<Battery x={0} y={0} kind="li" label={false} />
					</g>
					{/* sin red */}
					<g transform="translate(880,880)" opacity={sp(K3.c2 + 0.5)}>
						<circle r={52} fill="#13283E" stroke={C.alert} strokeWidth={4} />
						<path d="M-14,26 L-4,-26 L4,-26 L14,26 M-10,0 L10,0" stroke={C.muted} strokeWidth={5} fill="none" />
						<line x1={-36} y1={36} x2={36} y2={-36} stroke={C.alert} strokeWidth={7} strokeLinecap="round" />
					</g>
					{/* días nublados */}
					<g opacity={W(K3.c2days, K3.c3)}>
						{[0, 1, 2].map((i) => (
							<g key={i} opacity={sp(K3.c2days + 0.3 + i * 0.25)}>
								<Cloud x={200 + i * 150} y={880} s={0.9} />
							</g>
						))}
						<text x={350} y={960} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={C.muted}>
							días de autonomía
						</text>
					</g>
					<g opacity={sp(K3.c2gen)}>
						<Generator x={880} y={1080} s={0.6} />
						<text x={880} y={1120} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill={C.muted}>
							generador
						</text>
					</g>
				</g>

				{/* CASA 3: híbrida */}
				<g opacity={c3Op}>
					<Wire pts={pvToInv} />
					<Wire pts={invToHouse} />
					<Wire pts={batToInv} />
					<path d="M460,1380 L760,1380" stroke="#2C4560" strokeWidth={9} />
					<path d="M820,1380 L860,1380 L860,1330" stroke="#2C4560" strokeWidth={9} fill="none" />
					{/* interruptor que separa de la red */}
					<line
						x1={760}
						y1={1380}
						x2={760 + 60 * Math.cos((-30 * c3down * Math.PI) / 180)}
						y2={1380 + 60 * Math.sin((-30 * c3down * Math.PI) / 180)}
						stroke={c3down > 0.5 ? C.alert : '#2C4560'}
						strokeWidth={9}
						strokeLinecap="round"
					/>
					<Flow pts={pvToInv} f={f} on={1} color={C.dc} />
					<Flow pts={invToHouse} f={f} on={1} color={C.ac} />
					<Flow pts={batToInv} f={f} on={c3down} color={C.dc} />
					<Flow pts={[[460, 1380], [760, 1380]]} f={f} on={1 - c3down} color={C.ac} />
					<HouseExt x={HX} y={HY} w={300} lit={1} />
					<g transform={`translate(${IX},${IY}) scale(0.55)`}>
						<Inverter x={0} y={0} />
					</g>
					<g transform="translate(740,1180) scale(0.5)">
						<Battery x={0} y={0} kind="li" label={false} />
					</g>
					<Tower x={860} y={1330} s={0.9} down={c3down} />
					<g opacity={c3down} transform="translate(690,1010)">
						<text textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill={C.alert}>
							se separa de la red
						</text>
					</g>
				</g>

				{/* GIRO: batería ≠ respaldo */}
				<g opacity={twOp}>
					<g transform={`translate(330,1330)`}>
						<HouseExt x={0} y={0} w={300} lit={1 - cfgT} />
					</g>
					<g transform="translate(560,1160) scale(0.8)" opacity={sp(K3.twBat)}>
						<Battery x={0} y={0} kind="li" />
					</g>
					<g opacity={cfgT} transform="translate(540,920)">
						<rect x={-250} y={-40} width={500} height={64} rx={32} fill="#13283E" stroke={C.alert} strokeWidth={3} />
						<text y={4} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={C.alert}>
							Respaldo no configurado
						</text>
					</g>
				</g>

				{/* Y AUNQUE LO ESTÉ: circuitos */}
				<g opacity={circOp}>
					<rect x={90} y={760} width={840} height={640} rx={28} fill="#13283E" filter="url(#shadow)" />
					<text x={130} y={820} fontFamily={FONT} fontWeight={700} fontSize={28} fill={C.muted}>
						Ejemplo de circuitos en un apagón
					</text>
					{[
						{l: 'Refri', on: true},
						{l: 'Luces', on: true},
						{l: 'Internet', on: true},
						{l: 'Aire acond.', on: false},
						{l: 'Horno', on: false},
						{l: 'Ducha eléctrica', on: false},
					].map(({l, on}, i) => {
						const col = i % 2;
						const row = Math.floor(i / 2);
						const x = 130 + col * 400;
						const y = 860 + row * 170;
						const t = sp(K3.twCirc + 0.4 + i * 0.25);
						return (
							<g key={l} opacity={Math.min(1, t)}>
								<rect x={x} y={y} width={370} height={140} rx={20} fill={on ? '#16382F' : '#1A1F27'} stroke={on ? C.ac : '#3A4452'} strokeWidth={3} />
								<circle cx={x + 60} cy={y + 70} r={30} fill={on ? '#FFD86B' : '#2E3642'} />
								<text x={x + 110} y={y + 80} fontFamily={FONT} fontWeight={800} fontSize={32} fill={on ? C.text : '#6E7B8A'}>
									{l}
								</text>
							</g>
						);
					})}
				</g>

				{/* PREGUNTA: tablero */}
				<g opacity={askOp}>
					<g transform="translate(540,1140)">
						<rect x={-200} y={-260} width={400} height={500} rx={24} fill="url(#inv)" filter="url(#shadow)" />
						<text y={-205} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#1A2533">
							TABLERO
						</text>
						{Array.from({length: 8}).map((_, i) => {
							const col = i % 2;
							const row = Math.floor(i / 2);
							const on = i < 3;
							return (
								<g key={i} transform={`translate(${-120 + col * 140},${-160 + row * 95})`}>
									<rect x={0} y={0} width={100} height={70} rx={10} fill="#2A2F36" />
									<rect x={36} y={on ? 8 : 34} width={28} height={28} rx={6} fill={on ? C.ac : '#6E7B8A'} />
								</g>
							);
						})}
					</g>
				</g>

				{/* PARTE 4 */}
				<g opacity={nextOp}>
					<g transform="translate(540,1100)">
						<circle cx={-120} cy={-110} r={70} fill={C.sun} />
						<g transform="rotate(-20)">
							<rect x={-150} y={-20} width={300} height={170} rx={10} fill="#2E6BC0" stroke="#8FB8E8" strokeWidth={4} />
							<line x1={-50} y1={-20} x2={-50} y2={150} stroke="#8FB8E8" strokeWidth={3} />
							<line x1={50} y1={-20} x2={50} y2={150} stroke="#8FB8E8" strokeWidth={3} />
							<line x1={-150} y1={65} x2={150} y2={65} stroke="#8FB8E8" strokeWidth={3} />
						</g>
						<g transform="translate(190,-40)">
							<rect x={-18} y={-110} width={36} height={170} rx={18} fill="#E8EEF4" />
							<circle cy={80} r={36} fill={C.alert} />
							<rect x={-8} y={-60} width={16} height={130} rx={8} fill={C.alert} />
						</g>
					</g>
				</g>
			</svg>

			<AbsoluteFill style={{backgroundColor: '#000', opacity: flicker}} />

			{/* textos */}
			<Caption from={0} to={fr(K3.q)} kicker="APAGÓN" kickerColor={C.alert} title="Tres casas con paneles solares." />
			<Caption from={fr(K3.q)} to={fr(K3.c1)} title="¿Cuál sigue encendida?" big />
			<Caption from={fr(K3.c1)} to={fr(K3.c2)} kicker="1 · CONECTADA A LA RED" kickerColor={C.grid} title="Sin baterías: se apaga." />
			<Caption from={fr(K3.c2)} to={fr(K3.c2days)} kicker="2 · AISLADA" kickerColor={C.ac} title="No tiene red." sub="Todo sale de los paneles y las baterías." />
			<Caption from={fr(K3.c2days)} to={fr(K3.c3)} kicker="2 · AISLADA" kickerColor={C.ac} title="Diseñada para varios días sin sol." sub="Muchas usan un generador de respaldo." />
			<Caption from={fr(K3.c3)} to={fr(K3.tw)} kicker="3 · HÍBRIDA" kickerColor={C.sun} title="Red + baterías + un inversor que se separa de la red." />
			<Caption from={fr(K3.tw)} to={fr(K3.twCfg)} kicker="LO QUE CASI NADIE SABE" kickerColor={C.alert} title="Tener batería no garantiza luz en un apagón." />
			<Caption
				from={fr(K3.twCfg)}
				to={fr(K3.twCirc)}
				kicker="LO QUE CASI NADIE SABE"
				kickerColor={C.alert}
				title="Tener batería no garantiza luz en un apagón."
				sub="Si no está configurada para respaldo, se apaga igual."
			/>
			<Caption from={fr(K3.twCirc)} to={fr(K3.ask)} kicker="Y AUNQUE LO ESTÉ" kickerColor={C.sun} title="Solo se mantienen los circuitos elegidos." />
			<Caption from={fr(K3.ask)} to={fr(K3.next)} kicker="ANTES DE COMPRAR" kickerColor={C.ac} title="¿Qué circuitos quedan encendidos en un apagón?" />
			<Caption from={fr(K3.next)} to={EP3_FRAMES} kicker="PARTE 4" kickerColor={C.sun} title="¿El calor ayuda o perjudica a tus paneles?" />
			{f >= fr(K3.cta) && (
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
						opacity: interpolate(f, [fr(K3.cta), fr(K3.cta) + 10], [0, 1], clamp),
						transform: `scale(${spring({frame: f - fr(K3.cta), fps, config: {damping: 10}})})`,
						transformOrigin: 'left center',
					}}
				>
					Sígueme para la parte 4 →
				</div>
			)}
			<div style={{position: 'absolute', top: 300, left: 70, fontFamily: FONT, fontSize: 28, fontWeight: 600, color: C.muted, letterSpacing: 1}}>
				@mildred.linkimer
			</div>
		</AbsoluteFill>
	);
};
