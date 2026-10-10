import React, { useId, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

// Géométrie issue de ouedy/branding/ouedy-icone.svg (viewBox 512), comme le logo de l'app mobile.
const WHITE_ARC = "M 142.6 223.5 A 118 118 0 0 1 343.7 177.0"
const WHITE_HEAD = "M 376.4 147.6 L 377.1 214.2 L 311.0 206.5 Z"
const ORANGE_ARC = "M 369.4 288.5 A 118 118 0 0 1 168.3 335.0"
const ORANGE_HEAD = "M 135.6 364.4 L 134.9 297.8 L 201.0 305.5 Z"
const ARC_LENGTH = 252

// Logo Ouedy : deux flux (envoi / retour) qui forment le « O », autour de la pièce.
// animated : entrée dessinée ; spinning : rotation continue (chargements).
export default function OuedyLogo({ size = 96, animated = true, spinning = false, tile = true, radius = 116 }) {

    const id = useId().replace(/:/g, "")
    const root = useRef(null)

    useLayoutEffect(() => {

        const q = gsap.utils.selector(root)

        const ctx = gsap.context(() => {

            if (animated) {
                const tl = gsap.timeline()
                tl.from(root.current, { scale: 0.6, opacity: 0, duration: 0.5, ease: "back.out(1.8)" })
                  .fromTo(q(".o-white"), { strokeDashoffset: ARC_LENGTH }, { strokeDashoffset: 0, duration: 0.65, ease: "power3.out" }, 0.2)
                  .fromTo(q(".o-orange"), { strokeDashoffset: ARC_LENGTH }, { strokeDashoffset: 0, duration: 0.65, ease: "power3.out" }, 0.42)
                  .from(q(".o-head"), { opacity: 0, duration: 0.25 }, 0.85)
                  .from(q(".o-coin"), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.95)
            }

            if (spinning) {
                gsap.to(q(".o-ring"), { rotation: 360, transformOrigin: "256px 256px", duration: 1.4, ease: "power2.inOut", repeat: -1 })
                gsap.to(q(".o-coin"), { scale: 1.18, transformOrigin: "50% 50%", duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" })
            }

        }, root)

        return () => ctx.revert()

    }, [animated, spinning])

    return (
        <svg ref={root} width={size} height={size} viewBox="0 0 512 512" aria-label="Ouedy" role="img" style={{ display: "block", flexShrink: 0 }}>
            <defs>
                <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#2E6BB8" />
                    <stop offset="1" stopColor="#16396B" />
                </linearGradient>
                <radialGradient id={`glow${id}`} cx="0.3" cy="0.2" r="0.9">
                    <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.18" />
                    <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
            </defs>

            {tile && <rect width="512" height="512" rx={radius} fill={`url(#bg${id})`} />}
            {tile && <rect width="512" height="512" rx={radius} fill={`url(#glow${id})`} />}

            <g className="o-ring">
                <path className="o-white" d={WHITE_ARC} fill="none" stroke="#FFFFFF" strokeWidth={46} strokeLinecap="round" strokeDasharray={ARC_LENGTH} />
                <path className="o-orange" d={ORANGE_ARC} fill="none" stroke="#EC7F3F" strokeWidth={46} strokeLinecap="round" strokeDasharray={ARC_LENGTH} />
                <path className="o-head" d={WHITE_HEAD} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" />
                <path className="o-head" d={ORANGE_HEAD} fill="#E8783A" stroke="#E8783A" strokeWidth={10} strokeLinejoin="round" />
            </g>

            <circle className="o-coin" cx="256" cy="256" r="40" fill="#EC7F3F" stroke="#FFFFFF" strokeWidth={9} />
        </svg>
    )
}
