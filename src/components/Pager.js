import React, { useRef } from 'react'
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

// Remonte en haut de la zone qui défile (.page sur ordinateur, la fenêtre sur mobile)
// pour qu'on arrive au début de la nouvelle page et pas tout en bas.
const scrollToTop = (el) => {
    const page = el && el.closest('.page')
    if (page) page.scrollTo({ top: 0, behavior: 'smooth' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Même règle de pagination qu'avant : startAt = début de la page suivante (null = dernière page),
// middleStartAt = début de la page affichée.
export default function Pager({ startAt, middleStartAt, onPrev, onNext }) {

    const ref = useRef(null)

    const canPrev = (startAt === null && !!middleStartAt) || (!!startAt && startAt > 10)
    const canNext = startAt !== null

    if (!canPrev && !canNext) return null

    const go = (fn) => () => {
        scrollToTop(ref.current)
        fn()
    }

    return (
        <div className="pager" ref={ref}>
            <button onClick={go(onPrev)} disabled={!canPrev} aria-label="Page précédente"><FaChevronLeft /></button>
            <button onClick={go(onNext)} disabled={!canNext} aria-label="Page suivante"><FaChevronRight /></button>
        </div>
    )
}
