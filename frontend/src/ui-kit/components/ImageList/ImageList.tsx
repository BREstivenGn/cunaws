export function ImageList({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 gap-100">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex aspect-square items-center justify-center rounded-small bg-fog-white font-text text-ui-body-s text-muted-indigo"
        >
          {i + 1}
        </div>
      ))}
    </div>
  )
}
