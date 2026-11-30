import type { TipoCamion } from '../transportes';

/** Caja de ganado de madera con listones. */
function Caja({ x, y, w, h, pisos = 1 }: { x: number; y: number; w: number; h: number; pisos?: number }) {
  const lineas: number[] = [];
  const alto = h / pisos;
  for (let p = 0; p < pisos; p++) for (let i = 1; i <= 2; i++) lineas.push(y + p * alto + (alto * i) / 3);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill="#d9c29a" stroke="#7a5a2b" strokeWidth="2" />
      {lineas.map((ly) => (
        <line key={ly} x1={x + 3} x2={x + w - 3} y1={ly} y2={ly} stroke="#7a5a2b" strokeWidth="1.6" />
      ))}
      {pisos > 1 && <line x1={x} x2={x + w} y1={y + alto} y2={y + alto} stroke="#7a5a2b" strokeWidth="2.5" />}
    </g>
  );
}

function Rueda({ cx, cy = 60, r = 7 }: { cx: number; cy?: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#222" />
      <circle cx={cx} cy={cy} r={r * 0.4} fill="#aaa" />
    </g>
  );
}

/** Cabina de camión mirando a la derecha. */
function Cabina({ x, color }: { x: number; color: string }) {
  return (
    <g>
      <path d={`M${x} 53 V26 Q${x} 20 ${x + 6} 20 H${x + 20} L${x + 32} 36 V53 Z`} fill={color} stroke="#1f2937" strokeWidth="1.5" />
      <path d={`M${x + 7} 24 H${x + 19} L${x + 27} 34 H${x + 7} Z`} fill="#cfe8ff" />
    </g>
  );
}

const COLOR: Record<TipoCamion, string> = {
  rigido: '#facc15',
  trailer: '#dc2626',
  dospisos: '#1d4ed8',
  furgoneta: '#e5e7eb',
  pickup: '#ea580c',
  tractor: '#16a34a',
};

/** Logo de cada tipo de camión de ganado (vista lateral), para distinguir a los transportistas. */
export function LogoCamion({ tipo, className = 'h-16 w-full' }: { tipo: TipoCamion; className?: string }) {
  const c = COLOR[tipo];
  return (
    <svg viewBox="0 0 120 70" className={className} role="img" aria-label={tipo}>
      <line x1="2" x2="118" y1="67.5" y2="67.5" stroke="#cbd5c9" strokeWidth="2" />
      {tipo === 'rigido' && (
        <>
          <Caja x={6} y={14} w={70} h={39} />
          <rect x="6" y="52" width="104" height="4" fill="#374151" />
          <Cabina x={78} color={c} />
          <Rueda cx={22} />
          <Rueda cx={40} />
          <Rueda cx={96} />
        </>
      )}
      {tipo === 'trailer' && (
        <>
          <Caja x={2} y={10} w={84} h={40} />
          <rect x="2" y="50" width="112" height="4" fill="#374151" />
          <Cabina x={86} color={c} />
          <Rueda cx={12} />
          <Rueda cx={27} />
          <Rueda cx={42} />
          <Rueda cx={104} />
        </>
      )}
      {tipo === 'dospisos' && (
        <>
          <Caja x={6} y={4} w={70} h={49} pisos={2} />
          <rect x="6" y="52" width="104" height="4" fill="#374151" />
          <Cabina x={78} color={c} />
          <Rueda cx={22} />
          <Rueda cx={40} />
          <Rueda cx={96} />
        </>
      )}
      {tipo === 'furgoneta' && (
        <>
          <Caja x={4} y={24} w={52} h={30} />
          <line x1="56" x2="70" y1="50" y2="50" stroke="#374151" strokeWidth="3" />
          <path d="M70 55 V30 Q70 24 76 24 H100 Q106 24 110 32 L116 42 V55 Z" fill={c} stroke="#1f2937" strokeWidth="1.5" />
          <path d="M100 28 H104 L110 40 H100 Z" fill="#cfe8ff" />
          <Rueda cx={30} />
          <Rueda cx={82} />
          <Rueda cx={106} />
        </>
      )}
      {tipo === 'pickup' && (
        <>
          <Caja x={4} y={22} w={50} h={32} />
          <line x1="54" x2="66" y1="50" y2="50" stroke="#374151" strokeWidth="3" />
          <path d="M66 55 V40 H88 V28 Q88 24 92 24 H104 L114 38 V55 Z" fill={c} stroke="#1f2937" strokeWidth="1.5" />
          <path d="M93 28 H103 L109 37 H93 Z" fill="#cfe8ff" />
          <Rueda cx={28} />
          <Rueda cx={78} />
          <Rueda cx={106} />
        </>
      )}
      {tipo === 'tractor' && (
        <>
          <Caja x={2} y={24} w={62} h={30} />
          <line x1="64" x2="78" y1="50" y2="50" stroke="#374151" strokeWidth="3" />
          <rect x="80" y="32" width="34" height="16" rx="3" fill={c} stroke="#1f2937" strokeWidth="1.5" />
          <rect x="82" y="12" width="16" height="22" fill="none" stroke="#1f2937" strokeWidth="2.5" />
          <rect x="83.5" y="13.5" width="13" height="19" fill="#cfe8ff" opacity="0.7" />
          <Rueda cx={22} />
          <Rueda cx={42} />
          <Rueda cx={90} cy={55} r={12} />
          <Rueda cx={110} cy={60} r={6} />
        </>
      )}
    </svg>
  );
}
