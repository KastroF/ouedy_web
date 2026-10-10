import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

export default function ErrorMessage({errorMessage}) {

  const ref = useRef(null)

  // Petite secousse pour attirer l'œil sur l'erreur.
  useLayoutEffect(() => {
    const tween = gsap.fromTo(ref.current, { x: -8, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "elastic.out(1, 0.35)" })
    return () => tween.kill()
  }, [errorMessage])

  return (
    <div ref={ref} className="alert alert-error" role="alert">
        {errorMessage}
    </div>
  )
}
