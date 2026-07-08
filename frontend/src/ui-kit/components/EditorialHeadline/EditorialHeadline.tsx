export function EditorialHeadline() {
  return (
    <section className="px-500 py-800 text-center">
      <h2 className="mb-100 font-display text-heading-lg font-medium">Hecho para el trabajo en equipo</h2>
      <svg
        className="mx-auto mb-200 block h-3 w-[140px]"
        viewBox="0 0 140 12"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2 8 C 30 2, 60 12, 90 6 S 130 2, 138 6"
          stroke="#fca700"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <p className="mx-auto max-w-[600px] text-body text-muted-indigo">
        Descubrí los componentes que usamos pa construir experiencias consistentes en todo el producto.
      </p>
    </section>
  )
}
