import type { IconoActividad as TipoIcono } from '../data/catalogo-actividades';

type Props = {
  icono: TipoIcono;
  className?: string;
};

const PROPIEDADES_SVG = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function IconoActividad({ icono, className = 'size-6' }: Props) {
  if (icono === 'tarjetas') {
    return (
      <svg {...PROPIEDADES_SVG} className={className}>
        <rect x="3" y="7" width="14" height="12" rx="2" />
        <path d="M7 7V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
        <path d="M7 12h6M7 15h4" />
      </svg>
    );
  }

  if (icono === 'canciones') {
    return (
      <svg {...PROPIEDADES_SVG} className={className}>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="m10 8 4 2-4 2z" />
        <path d="M6 20h12M8 18v2M16 18v2" />
      </svg>
    );
  }

  return (
    <svg {...PROPIEDADES_SVG} className={className}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="m6.3 6.3 2.4 2.4M15.3 15.3l2.4 2.4M17.7 6.3l-2.4 2.4M8.7 15.3l-2.4 2.4" />
    </svg>
  );
}
