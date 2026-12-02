import React from 'react';
import {
	AbsoluteFill,
	Audio,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	Easing,
} from 'remotion';
import {C, FONT, Caption, fadeWindow} from './SolarRed';

/*
 * Episodio 2 — ¿Cuántas baterías necesitas para un apagón?
 *
 * Datos (ver guion-ep2.md para fuentes):
 *  Refrigeradora: 402 kWh/año (ENERGY STAR, top-freezer 21,8 ft³) → 402/365 = 1,101 kWh/día → × 8/24 = 367 Wh
 *  4 bombillos LED de 9 W (FTC: LED de 800 lm ≈ 9 W) → 4 × 9 × 8 = 288 Wh
 *  Router + módem 12,7 W (Malmodin et al., 2023) → 12,7 × 8 = 102 Wh
 *  Total 757 Wh × 1,10 (pérdidas del inversor) = 833 Wh
 *  LiFePO4 al 80 % → 833 / 0,8 = 1041 Wh nominales ≤ 1 × (12,8 V × 100 Ah = 1280 Wh)
 *  Plomo-ácido al 50 % → 833 / 0,5 = 1666 Wh nominales → 2 × (12 V × 100 Ah = 1200 Wh)
 */

// Línea de tiempo provisional (se ajusta al audio)
export const T2 = {
	scenario: 180,
	consumo: 390,
	perdidas: 690,
	dod: 840,
	result: 1140,
	close: 1380,
	cta: 1440,
	total: 1530,
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useIn = (start: number, damping = 14) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: f - start, fps, config: {damping}});
};

// ---------- Iconos ----------
const Fridge: React.FC = () => (
	<g>
		<rect x={-34} y={-55} width={68} height={110} rx={10} fill={C.house} />
		<line x1={-34} y1={-12} x2={34} y2={-12} stroke="#9FB3C8" strokeWidth={4} />
		<rect x={20} y={-44} width={6} height={22} rx={3} fill="#7A8796" />
		<rect x={20} y={0} width={6} height={30} rx={3} fill="#7A8796" />
	</g>
);
const Bulb: React.FC = () => (
	<g>
		<circle cx={0} cy={-14} r={34} fill="#FFD86B" />
		<rect x={-16} y={18} width={32} height={14} rx={3} fill="#9FB3C8" />
		<rect x={-12} y={34} width={24} height={10} rx={3} fill="#7A8796" />
	</g>
);
const Router: React.FC = () => (
	<g>
		<line x1={-24} y1={-6} x2={-34} y2={-50} stroke="#9FB3C8" strokeWidth={6} strokeLinecap="round" />
		<line x1={24} y1={-6} x2={34} y2={-50} stroke="#9FB3C8" strokeWidth={6} strokeLinecap="round" />
		<rect x={-50} y={-8} width={100} height={42} rx={10} fill={C.house} />
		{[-28, -12, 4].map((x) => (
			<circle key={x} cx={x} cy={13} r={4} fill={C.ac} />
		))}
	</g>
);

// ---------- Tarjeta de consumo ----------
const LoadRow: React.FC<{
	y: number;
	start: number;
	icon: React.ReactNode;
	name: string;
	calc: string;
	wh: number;
	maxWh: number;
}> = ({y, start, icon, name, calc, wh, maxWh}) => {
	const f = useCurrentFrame();
	const s = useIn(start);
	const bar = interpolate(f, [start + 10, start + 40], [0, wh / maxWh], {...clamp, easing: Easing.out(Easing.cubic)});
	const shown = Math.round(bar * maxWh);
	return (
		<g transform={`translate(0,${y})`} opacity={s}>
			<g transform={`translate(130,0) scale(${0.8 + s * 0.2})`}>{icon}</g>
			<text x={220} y={-22} fontFamily={FONT} fontWeight={700} fontSize={34} fill={C.text}>
				{name}
			</text>
			<text x={220} y={16} fontFamily={FONT} fontWeight={500} fontSize={28} fill={C.muted}>
				{calc}
			</text>
			<rect x={220} y={30} width={560} height={18} rx={9} fill="#1B3047" />
			<rect x={220} y={30} width={560 * bar} height={18} rx={9} fill={C.sun} />
			<text x={930} y={-14} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={40} fill={C.sun}>
				{shown} Wh
			</text>
		</g>
	);
};

// ---------- Batería con profundidad de descarga ----------
const DodBattery: React.FC<{
	x: number;
	y: number;
	label: string;
	dod: number;
	start: number;
	color: string;
}> = ({x, y, label, dod, start, color}) => {
	const f = useCurrentFrame();
	const s = useIn(start);
	const W = 300;
	const H = 420;
	const fill = interpolate(f, [start + 15, start + 55], [0, dod], {...clamp, easing: Easing.out(Easing.cubic)});
	const usableH = (H - 28) * fill;
	return (
		<g transform={`translate(${x},${y})`} opacity={s}>
			<rect x={W / 2 - 40} y={-24} width={80} height={28} rx={6} fill="#7E95AE" />
			<rect x={0} y={0} width={W} height={H} rx={26} fill="#0B1622" stroke="#7E95AE" strokeWidth={6} />
			{/* reserva que no se usa */}
			<rect x={14} y={14} width={W - 28} height={Math.max(0, H - 28 - usableH)} rx={16} fill="url(#hatch)" opacity={fill > 0 ? 1 : 0} />
			{/* parte utilizable */}
			<rect x={14} y={H - 14 - usableH} width={W - 28} height={usableH} rx={16} fill={color} />
			<text
				x={W / 2}
				y={H - 14 - usableH / 2 + 22}
				textAnchor="middle"
				fontFamily={FONT}
				fontWeight={800}
				fontSize={64}
				fill={C.bgDay}
				opacity={fill > 0.2 ? 1 : 0}
			>
				{Math.round(fill * 100)} %
			</text>
			<text x={W / 2} y={H + 60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={C.text}>
				{label}
			</text>
			<text x={W / 2} y={H + 100} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={26} fill={C.muted}>
				se usa hasta el {Math.round(dod * 100)} %
			</text>
		</g>
	);
};

// ---------- Resultado ----------
const MiniBattery: React.FC<{x: number; y: number; color: string; show: number}> = ({x, y, color, show}) => (
	<g transform={`translate(${x},${y}) scale(${show})`} opacity={show}>
		<rect x={-55} y={-80} width={110} height={160} rx={16} fill="#0B1622" stroke={color} strokeWidth={6} />
		<rect x={-22} y={-96} width={44} height={16} rx={4} fill={color} />
		<rect x={-41} y={-66} width={82} height={132} rx={10} fill={color} opacity={0.85} />
	</g>
);

const ResultCol: React.FC<{
	x: number;
	title: string;
	color: string;
	count: number;
	need: string;
	unit: string;
	start: number;
}> = ({x, title, color, count, need, unit, start}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = useIn(start);
	return (
		<g transform={`translate(${x},0)`} opacity={s}>
			<rect x={-200} y={760} width={400} height={620} rx={28} fill="#13283E" stroke={color} strokeWidth={3} />
			<text x={0} y={830} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill={color}>
				{title}
			</text>
			<text x={0} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={29} fill={C.muted}>
				{need}
			</text>
			{Array.from({length: count}).map((_, i) => {
				const show = spring({frame: f - start - 15 - i * 10, fps, config: {damping: 12}});
				const cx = count === 1 ? 0 : i === 0 ? -70 : 70;
				return <MiniBattery key={i} x={cx} y={1060} color={color} show={show} />;
			})}
			<text x={0} y={1235} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={88} fill={C.text}>
				{count}
			</text>
			<text x={0} y={1290} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} fill={C.muted}>
				{count === 1 ? 'batería' : 'baterías'}
			</text>
			<text x={0} y={1338} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={25} fill={C.muted}>
				{unit}
			</text>
		</g>
	);
};

// ---------- Composición ----------
export const Ep2Baterias: React.FC<{withAudio?: boolean}> = ({withAudio = false}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();

	const sceneOp = (a: number, b: number) => fadeWindow(f, a, b, 10);

	// Totales
	const total = 757;
	const withLoss = 833;
	const totalCount = Math.round(
		interpolate(f, [T2.consumo + 150, T2.consumo + 190], [0, total], clamp),
	);
	const lossCount = Math.round(interpolate(f, [T2.perdidas + 40, T2.perdidas + 80], [total, withLoss], clamp));

	const hookS = spring({frame: f, fps, config: {damping: 12}});
	const qPulse = 1 + Math.sin(f / 7) * 0.06;

	return (
		<AbsoluteFill style={{backgroundColor: C.bgDay}}>
			{withAudio && <Audio src={staticFile('voz-ep2.mp3')} />}
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
				<defs>
					<pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
						<rect width="18" height="18" fill="#16283B" />
						<line x1="0" y1="0" x2="0" y2="18" stroke="#2C4560" strokeWidth="8" />
					</pattern>
				</defs>

				{/* 1 · Gancho: batería con signo de pregunta */}
				<g opacity={sceneOp(0, T2.scenario)} transform={`translate(500,1060) scale(${hookS})`}>
					<rect x={-150} y={-230} width={300} height={440} rx={34} fill="#0B1622" stroke={C.ac} strokeWidth={8} />
					<rect x={-50} y={-262} width={100} height={32} rx={8} fill={C.ac} />
					<text
						x={0}
						y={70}
						textAnchor="middle"
						fontFamily={FONT}
						fontWeight={800}
						fontSize={260}
						fill={C.ac}
						transform={`scale(${qPulse})`}
					>
						?
					</text>
				</g>

				{/* 2 · Escenario: reloj de 8 h + equipos */}
				<g opacity={sceneOp(T2.scenario, T2.consumo)}>
					<g transform={`translate(500,860) scale(${useIn(T2.scenario)})`}>
						<circle r={110} fill="#0B1622" stroke={C.sun} strokeWidth={8} />
						<text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={86} fill={C.sun}>
							8 h
						</text>
					</g>
					{[
						{x: 230, icon: <Fridge />, name: 'Refrigeradora', d: 50},
						{x: 500, icon: <Bulb />, name: '4 bombillos LED', d: 80},
						{x: 770, icon: <Router />, name: 'Router', d: 110},
					].map(({x, icon, name, d}) => {
						const s = spring({frame: f - T2.scenario - d, fps, config: {damping: 13}});
						return (
							<g key={name} transform={`translate(${x},1180)`} opacity={s}>
								<g transform={`scale(${1.3 * s})`}>{icon}</g>
								<text y={130} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill={C.text}>
									{name}
								</text>
							</g>
						);
					})}
				</g>

				{/* 3 · Consumo */}
				<g opacity={sceneOp(T2.consumo, T2.perdidas)}>
					<LoadRow
						y={800}
						start={T2.consumo + 10}
						icon={<Fridge />}
						name="Refrigeradora"
						calc="402 kWh/año ÷ 365 × 8/24"
						wh={367}
						maxWh={367}
					/>
					<LoadRow
						y={990}
						start={T2.consumo + 55}
						icon={<Bulb />}
						name="4 bombillos LED"
						calc="4 × 9 W × 8 h"
						wh={288}
						maxWh={367}
					/>
					<LoadRow
						y={1180}
						start={T2.consumo + 100}
						icon={<Router />}
						name="Router + módem"
						calc="12,7 W × 8 h"
						wh={102}
						maxWh={367}
					/>
					<g opacity={interpolate(f, [T2.consumo + 145, T2.consumo + 160], [0, 1], clamp)}>
						<line x1={70} y1={1290} x2={930} y2={1290} stroke={C.wire} strokeWidth={3} />
						<text x={70} y={1370} fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.text}>
							Total
						</text>
						<text x={930} y={1375} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={72} fill={C.sun}>
							{totalCount} Wh
						</text>
					</g>
				</g>

				{/* 4 · Pérdidas del inversor */}
				<g opacity={sceneOp(T2.perdidas, T2.dod)}>
					<text x={500} y={980} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={48} fill={C.muted}>
						757 Wh × 1,10
					</text>
					<text
						x={500}
						y={1170}
						textAnchor="middle"
						fontFamily={FONT}
						fontWeight={800}
						fontSize={150}
						fill={C.sun}
					>
						{lossCount} Wh
					</text>
					<text x={500} y={1260} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.muted}>
						energía que debe entregar la batería
					</text>
				</g>

				{/* 5 · Profundidad de descarga */}
				<g opacity={sceneOp(T2.dod, T2.result)}>
					<DodBattery x={110} y={830} label="Plomo-ácido" dod={0.5} start={T2.dod + 20} color={C.sun} />
					<DodBattery x={590} y={830} label="Litio (LiFePO4)" dod={0.8} start={T2.dod + 70} color={C.ac} />
				</g>

				{/* 6 · Resultado */}
				<g opacity={sceneOp(T2.result, T2.total + 10)}>
					<ResultCol
						x={280}
						title="Litio"
						color={C.ac}
						count={1}
						need="833 ÷ 0,8 = 1041 Wh"
						unit="de 12,8 V y 100 Ah (1280 Wh)"
						start={T2.result + 10}
					/>
					<ResultCol
						x={720}
						title="Plomo-ácido"
						color={C.sun}
						count={2}
						need="833 ÷ 0,5 = 1666 Wh"
						unit="de 12 V y 100 Ah (1200 Wh c/u)"
						start={T2.result + 60}
					/>
				</g>
			</svg>

			{/* Textos */}
			<Caption from={0} to={T2.scenario} kicker="PARTE 2" kickerColor={C.ac} title="¿Cuántas baterías necesitas para un apagón?" />
			<Caption
				from={T2.scenario}
				to={T2.consumo}
				kicker="EL ESCENARIO"
				kickerColor={C.sun}
				title="Un apagón de 8 horas."
				sub="Quieres mantener lo esencial encendido."
			/>
			<Caption
				from={T2.consumo}
				to={T2.perdidas}
				kicker="1 · SUMA EL CONSUMO"
				kickerColor={C.sun}
				title="Energía = potencia × horas"
			/>
			<Caption
				from={T2.perdidas}
				to={T2.dod}
				kicker="2 · SUMA PÉRDIDAS"
				kickerColor={C.sun}
				title="+10 % por el inversor"
				sub="Convertir la energía de la batería en corriente alterna tiene pérdidas."
			/>
			<Caption
				from={T2.dod}
				to={T2.result}
				kicker="3 · EL TRUCO"
				kickerColor={C.alert}
				title="La batería no se vacía por completo."
				sub="Descargarla de más acorta su vida útil."
			/>
			<Caption
				from={T2.result}
				to={T2.close}
				kicker="RESULTADO"
				kickerColor={C.ac}
				title="Mismo apagón, distinta batería."
			/>
			<Caption
				from={T2.close}
				to={T2.total}
				kicker="OJO"
				kickerColor={C.alert}
				title="Esto es un ejemplo."
				sub="Revisa la etiqueta de consumo de tus equipos."
			/>
			{f >= T2.cta && (
				<div
					style={{
						position: 'absolute',
						top: 590,
						left: 70,
						padding: '22px 36px',
						borderRadius: 999,
						backgroundColor: C.sun,
						color: C.bgDay,
						fontFamily: FONT,
						fontSize: 44,
						fontWeight: 800,
						opacity: interpolate(f, [T2.cta, T2.cta + 10], [0, 1], clamp),
						transform: `scale(${spring({frame: f - T2.cta, fps, config: {damping: 10}})})`,
						transformOrigin: 'left center',
						zIndex: 2,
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
