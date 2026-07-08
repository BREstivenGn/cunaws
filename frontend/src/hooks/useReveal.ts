import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Entrada estandar de pagina/seccion: fade + subida sutil con stagger sobre
// los hijos marcados con [data-reveal]. Duraciones segun foundations/motion
// (250ms transicion, ease-out-bold) y respeta prefers-reduced-motion via
// gsap.matchMedia (los usuarios con reduced-motion ven el contenido al instante).
export function useReveal<T extends HTMLElement>() {
  const scope = useRef<T>(null)

  useEffect(() => {
    const mm = gsap.matchMedia(scope)

    mm.add(
      {
        motionOk: '(prefers-reduced-motion: no-preference)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { reduceMotion } = context.conditions as { reduceMotion: boolean }
        gsap.fromTo(
          '[data-reveal]',
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: reduceMotion ? 0 : 0.25,
            ease: 'expo.out',
            stagger: reduceMotion ? 0 : 0.06,
            clearProps: 'all',
          },
        )
      },
    )

    return () => mm.revert()
  }, [])

  return scope
}
