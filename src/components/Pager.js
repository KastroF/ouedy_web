import React from 'react'
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

// Même règle de pagination qu'avant : startAt = début de la page suivante (null = dernière page),
// middleStartAt = début de la page affichée.
export default function Pager({ startAt, middleStartAt, onPrev, onNext }) {

    const canPrev = (startAt === null && !!middleStartAt) || (!!startAt && startAt > 10)
    const canNext = startAt !== null

    if (!canPrev && !canNext) return null

    return (
        <div className="pager">
            <button onClick={onPrev} disabled={!canPrev} aria-label="Page précédente"><FaChevronLeft /></button>
            <button onClick={onNext} disabled={!canNext} aria-label="Page suivante"><FaChevronRight /></button>
        </div>
    )
}
