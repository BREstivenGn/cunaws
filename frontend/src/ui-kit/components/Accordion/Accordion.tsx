import { useState } from 'react'

type AccordionItem = {
  title: string
  content: string
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="flex flex-col rounded-large border border-fog-white">
      {items.map((item, i) => {
        const isOpen = openIndex === i
        return (
          <div key={item.title} className="border-b border-fog-white last:border-b-0">
            <button
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="flex w-full items-center justify-between px-200 py-150 font-text text-ui-body-m font-medium text-midnight-navy"
            >
              {item.title}
              <span className={`transition-transform duration-100 ${isOpen ? 'rotate-180' : ''}`}>▾</span>
            </button>
            {isOpen && (
              <div className="px-200 pb-150 font-text text-ui-body-m text-muted-indigo">{item.content}</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
