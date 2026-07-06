export function Breadcrumbs({ items }: { items: string[] }) {
  return (
    <nav className="flex items-center gap-100 font-text text-ui-body-s">
      {items.map((item, i) => (
        <span key={item} className="flex items-center gap-100">
          {i > 0 && <span className="text-ash-gray">/</span>}
          <span className={i === items.length - 1 ? 'font-medium text-midnight-navy' : 'text-muted-indigo'}>
            {item}
          </span>
        </span>
      ))}
    </nav>
  )
}
