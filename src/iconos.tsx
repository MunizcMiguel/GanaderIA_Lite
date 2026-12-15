/** Iconos de línea, monocromos (heredan el color del texto). */
const TRAZOS = {
  nacimiento: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  venta: <path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" />,
  matadero: (
    <>
      <path d="M2 6h12v10H2zM14 9h4l3 3v4h-7" />
      <circle cx="6.5" cy="18" r="2" />
      <circle cx="17.5" cy="18" r="2" />
    </>
  ),
  desaparicion: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  mercado: <path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6" />,
  particular: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
    </>
  ),
  asturias: (
    <>
      <path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  fuera: <path d="M4 12h15M13 6l6 6-6 6" />,
  ok: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.8 2.8L16 9.5" />
    </>
  ),
  /** Brote: el mismo símbolo del logo de la app principal. */
  brote: (
    <path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
  ),
  /** Cabeza de vaca: cuernos, orejas, cara, ojos y morro. */
  vaca: (
    <>
      <path d="M8 6.5C7 5.5 6.6 4 7 2.8M16 6.5c1-1 1.4-2.5 1-3.7" />
      <path d="M8 8.2C6.3 9 4.4 9 3 8M16 8.2c1.7.8 3.6.8 5-.2" />
      <path d="M8 7.2c0-.7.6-1.2 1.2-1.2h5.6c.6 0 1.2.5 1.2 1.2v6.3H8z" />
      <ellipse cx="12" cy="16.8" rx="4.6" ry="3.4" />
      <circle cx="10.2" cy="10" r=".7" fill="currentColor" />
      <circle cx="13.8" cy="10" r=".7" fill="currentColor" />
      <circle cx="10.5" cy="17" r=".6" fill="currentColor" />
      <circle cx="13.5" cy="17" r=".6" fill="currentColor" />
    </>
  ),
  derecha: <path d="M9 6l6 6-6 6" />,
  telefono: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  reloj: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  crotal: (
    <>
      <path d="M8 3h8l3 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8z" />
      <circle cx="12" cy="8" r="1.6" />
      <path d="M9 14h6M9 17h4" />
    </>
  ),
  altas: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  bajas: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h8" />
    </>
  ),
  compra: <path d="M10 17l5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />,
  urgencia: <path d="M12 3l9.5 16.5h-19zM12 10v4.5M12 17.5h.01" />,
  tarjeta: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <circle cx="8.5" cy="11" r="2.2" />
      <path d="M5.5 16.2c.7-1.5 1.8-2.2 3-2.2s2.3.7 3 2.2M14 10h4.5M14 13.5h3.5" />
    </>
  ),
  parcela: <path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13M15 7v13" />,
  abono: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />,
  fito: <path d="M8 21h6M11 21V11M7 11h8l-1-4H8zM10 7V4h2M15 9h2M17 6.5l2-1M17 11.5l2 1M19 9h2" />,
  descargar: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  sobre: <path d="M3 6h18v12H3zM3 6l9 7 9-7" />,
  papelera: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />,
  ayudas: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5a4 4 0 1 0 0 7M7 11h6M7 13h6" />,
    carpeta: <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18" />,
  buscar: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />,
  qr: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2M16 16h2v2" />,
  camara: <path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />,
  libro: <path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z" />,
  atras: <path d="M19 12H5M12 19l-7-7 7-7" />,
  ajustes: (
    <>
      <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  microfono: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7" />
    </>
  ),
  sincronizar: <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />,
  subir: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
  bajar: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  externo: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  agenda: <path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6M9 11h4" />,
  cerrar: <path d="M6 6l12 12M18 6L6 18" />,
  copiar: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
} as const;

export type NombreIcono = keyof typeof TRAZOS;

/** Logo de GanaderIA: cuadrado verde bosque con el brote en amarillo. */
export function Logo({ tamano = 'h-11 w-11' }: { tamano?: string }) {
  return (
    <span className={`flex ${tamano} shrink-0 items-center justify-center rounded-xl bg-marca text-amarillo shadow-sm`}>
      <Icono nombre="brote" className="h-[60%] w-[60%]" />
    </span>
  );
}

/** «Ganader» en tinta y «IA» en verde, como en la app principal. */
export function Marca({ className = 'text-2xl' }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight text-tinta ${className}`}>
      Ganader<span className="text-ia">IA</span>
    </span>
  );
}

export function Icono({ nombre, className = 'h-6 w-6' }: { nombre: NombreIcono; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {TRAZOS[nombre]}
    </svg>
  );
}
