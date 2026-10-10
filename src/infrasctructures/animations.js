import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

// Fait entrer les enfants d'un conteneur en cascade quand deps change (fin d'un chargement, nouvelle page…).
export const useStagger = (ref, deps) => {

    useLayoutEffect(() => {
        if (!ref.current || !ref.current.children.length) return
        const tween = gsap.from(ref.current.children, { y: 16, opacity: 0, duration: 0.4, stagger: 0.04, ease: "power2.out", clearProps: "all" })
        return () => tween.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps)
}

// Garde en mémoire, pendant 1,6 s, l'identifiant de la commande qui vient de changer en direct.
export const useFlash = () => {

    const [flashId, setFlashId] = useState(null)
    const timer = useRef(null)

    const flash = useCallback((id) => {
        clearTimeout(timer.current)
        setFlashId(id)
        timer.current = setTimeout(() => setFlashId(null), 1600)
    }, [])

    useEffect(() => () => clearTimeout(timer.current), [])

    return [flashId, flash]
}
