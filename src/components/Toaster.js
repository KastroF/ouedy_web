import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

// Notifications légères (remplacent les alert() bloquants).
const subscribers = new Set()
let nextId = 1

export const toast = (message, tone = "success") => {
    const item = { id: nextId++, message, tone }
    subscribers.forEach(fn => fn(item))
}

function Toast({ item, onDone }) {

    const ref = useRef(null)

    useEffect(() => {
        const tl = gsap.timeline({ onComplete: onDone })
        tl.fromTo(ref.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" })
          .to(ref.current, { x: 60, opacity: 0, duration: 0.35, ease: "power2.in" }, "+=3.2")
        return () => tl.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return <div ref={ref} className={`toast tone-${item.tone}`} role="status">{item.message}</div>
}

export default function Toaster() {

    const [items, setItems] = useState([])

    useEffect(() => {
        const fn = (item) => setItems(list => [...list, item])
        subscribers.add(fn)
        return () => subscribers.delete(fn)
    }, [])

    return (
        <div className="toaster">
            {items.map(item => (
                <Toast key={item.id} item={item} onDone={() => setItems(list => list.filter(i => i.id !== item.id))} />
            ))}
        </div>
    )
}
