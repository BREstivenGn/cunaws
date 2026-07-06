type SkeletonProps = {
  variant?: 'text' | 'circular' | 'rectangular'
  width?: string
  height?: string
}

const variants = {
  text: 'rounded-small',
  circular: 'rounded-full',
  rectangular: 'rounded-large',
}

export function Skeleton({ variant = 'text', width = '100%', height = '16px' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-fog-white ${variants[variant]}`}
      style={{ width, height }}
    />
  )
}
