import { useId, type SVGProps } from 'react'
import { monogramGeometry, monogramViewBox } from '@/lib/monogram'

const geo = monogramGeometry()
const viewBox = monogramViewBox(2)

type Props = SVGProps<SVGSVGElement> & {
  /** 'gradient' = rose-gold foil, 'current' = inherits text colour */
  tone?: 'gradient' | 'current'
  title?: string
}

/** The VA monogram — "The Shared Line". */
export function Monogram({ tone = 'current', title = 'Vijay Associates', ...rest }: Props) {
  const id = useId().replace(/:/g, '')
  const fill = tone === 'gradient' ? `url(#va-g-${id})` : 'currentColor'
  return (
    <svg viewBox={viewBox} role="img" aria-label={title} {...rest}>
      {tone === 'gradient' && (
        <defs>
          <linearGradient id={`va-g-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E2B4A2" />
            <stop offset="0.5" stopColor="#C98975" />
            <stop offset="1" stopColor="#A8705F" />
          </linearGradient>
        </defs>
      )}
      <MonogramShapes fill={fill} />
    </svg>
  )
}

export function MonogramShapes({ fill }: { fill: string }) {
  const { body, bar, serifTop, serifFoot } = geo
  return (
    <g fill={fill}>
      <path d={body} />
      <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} />
      <rect x={serifTop.x} y={serifTop.y} width={serifTop.w} height={serifTop.h} />
      <rect x={serifFoot.x} y={serifFoot.y} width={serifFoot.w} height={serifFoot.h} />
    </g>
  )
}

export const monogram = { geo, viewBox }
