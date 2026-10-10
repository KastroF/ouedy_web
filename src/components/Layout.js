import React, { useContext, useLayoutEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { CiUser } from "react-icons/ci";
import { TbReportAnalytics } from "react-icons/tb";
import { FaChartBar } from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";
import OuedyLogo from './OuedyLogo'
import Toaster from './Toaster'
import { AuthContext } from '../navigation/AuthProvider'
import { useFetchFunctions } from '../infrasctructures/Functions'
import { useRealtimeStatus } from '../infrasctructures/realtime'

const ROLES = { agg: "Agrégateur", rec: "Recouvreur", pos: "Point de vente" }

const LINKS = [
    { to: "/", label: "Mon profil", Icon: CiUser, end: true },
    { to: "/historic", label: "Historique", Icon: TbReportAnalytics },
    { to: "/report", label: "Rapport", Icon: FaChartBar },
]

// Cadre commun à toutes les pages connectées (autrefois recopié dans chaque écran).
export default function Layout() {

    const { user } = useContext(AuthContext)
    const { disconnect } = useFetchFunctions()
    const live = useRealtimeStatus()
    const location = useLocation()
    const sidebar = useRef(null)
    const page = useRef(null)

    // Le menu n'entre qu'une fois ; la page glisse à chaque changement de rubrique.
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".nav-link, .sidebar-foot", { x: -16, opacity: 0, duration: 0.45, stagger: 0.06, ease: "power2.out", delay: 0.2, clearProps: "all" })
        }, sidebar)
        return () => ctx.revert()
    }, [])

    const section = location.pathname.split("/")[1]

    useLayoutEffect(() => {
        const tween = gsap.fromTo(page.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power2.out", clearProps: "transform" })
        return () => tween.kill()
    }, [section])

    return (
        <div className="app-shell">

            <aside className="sidebar" ref={sidebar}>

                <div className="brand">
                    <OuedyLogo size={44} />
                    <div className="brand-text">
                        <strong>OUEDY</strong>
                        <span>SERVICES</span>
                    </div>
                </div>

                <nav className="nav">
                    {LINKS.map(({ to, label, Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}>
                            <Icon aria-hidden="true" />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-foot">

                    <div className={`live ${live ? "is-live" : ""}`} title={live ? "Les changements arrivent en temps réel" : "Reconnexion en cours…"}>
                        <span className="live-dot" />
                        {live ? "En direct" : "Hors ligne"}
                    </div>

                    <div className="me">
                        <div className="avatar">{(user.name || "?").trim().charAt(0).toUpperCase()}</div>
                        <div className="me-text">
                            <strong>{user.name}</strong>
                            <span>{ROLES[user.status] || ""}</span>
                        </div>
                        <button className="icon-btn" onClick={() => disconnect()} title="Se déconnecter" aria-label="Se déconnecter">
                            <FiLogOut />
                        </button>
                    </div>
                </div>
            </aside>

            <main className="page" ref={page}>
                <Outlet />
            </main>

            <Toaster />
        </div>
    )
}
