import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap';
import { FiUsers, FiShoppingBag } from "react-icons/fi";
import { AuthContext } from '../navigation/AuthProvider'
import { useFetchFunctions } from '../infrasctructures/Functions';
import { GET_PARTNERS_URL, LOCK_URL, SEARCH_PARTNER_URL } from '../infrasctructures/config';
import { formatAmount } from '../infrasctructures/orders';
import { SERVICES } from '../constants/theme';
import Partners from '../components/Partners';
import Modal from '../components/Modal';
import { toast } from '../components/Toaster';

const ROLES = { agg: "Agrégateur", rec: "Recouvreur", pos: "Point de vente" }

// Compteur qui défile jusqu'à sa valeur.
function CountUp({ value }) {

    const ref = useRef(null)

    useLayoutEffect(() => {
        const counter = { v: 0 }
        const tween = gsap.to(counter, {
            v: Number(value) || 0, duration: 1.1, ease: "power2.out",
            onUpdate: () => { if (ref.current) ref.current.textContent = Math.round(counter.v).toLocaleString("fr-FR") }
        })
        return () => tween.kill()
    }, [value])

    return <span ref={ref}>0</span>
}


export default function Dashboard() {

    const {user, token, setRecss, refreshUser} = useContext(AuthContext);
    const {postFunction} = useFetchFunctions();
    const [status, setStatus] = useState("");
    const [partners, setPartners] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [pending, setPending] = useState(null);
    const [modal, setModal] = useState(null);
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState(query);
    const [recs, setRecs] = useState([]);
    const root = useRef(null);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".hero > *", { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" })
            gsap.from(".stat, .wallet", { y: 24, opacity: 0, duration: 0.55, stagger: 0.07, delay: 0.2, ease: "power3.out", clearProps: "all" })
        }, root)
        return () => ctx.revert()
    }, [status])

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedQuery(query);
      }, 500);

      return () => {
        clearTimeout(handler);
      };
    }, [query]);

    useEffect(() => {

      if (debouncedQuery) {

        postFunction(SEARCH_PARTNER_URL, {query: debouncedQuery, status: user.status}, token).then((data) => {

            if(data && data.status === 0){
                setPartners(data.users);
            }
        })

      } else if (status) {

        // Recherche effacée : on revient à la liste complète.
        loadPartners(status);
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedQuery]);

  const loadPartners = (text) => {

        setLoadingList(true);

        postFunction(GET_PARTNERS_URL, {status: text, userStatus: user.status, startAt: 0 }, token).then((data) => {

            setLoadingList(false);

            if(data && data.status === 0){

                    setPartners(data.data);

                    const list = [{label: user.name, value: user._id}, ...data.recs.map(item => ({label: item.name, value: item._id}))];
                    setRecs(list);
                    setRecss(list);
            }
        })
  }

  const openList = (text) => {

        setQuery("");
        setStatus(text);
        loadPartners(text);
  }

    const onStatus = (_id, active) => {

           setPending(_id);

           postFunction(LOCK_URL, {_id, active}, token).then((data) => {

                setPending(null);

                if(data && data.status === 0){

                        setPartners(olPartners => olPartners.map((item) =>
                            item._id === _id ? {...item, active: !item.active} : item
                        ))
                        toast(active ? "Compte bloqué" : "Compte débloqué", active ? "danger" : "success")

                }else{

                        toast("Une erreur s'est produite", "danger")
                }
           })
    }

    // Partners appelle openModal(statut, "plus" | "edit", id) ou openModal(id, "send").
    const openModal = (first, mode, id) => {

        if(mode === "send"){

            setModal({ mode, item: partners.find(item => item._id === first) });

        }else{

            setModal({ mode, position: first, item: id ? partners.find(item => item._id === id) : null });
        }
    }

    // Le recouvreur n'a pas de stock : on ne lui montre pas les soldes de l'agrégateur.
    const wallets = user.status === "rec" ? [] : SERVICES.filter(s => user.services && user.services.includes(s.key))

  return (
    <div ref={root}>

        {modal && <Modal visible={true} mode={modal.mode} position={modal.position} item={modal.item} recs={recs}
            onClose={() => setModal(null)} onDone={() => { refreshUser(); if(status) loadPartners(status); }} />}

        {status ?

            <Partners
                status={status}
                partners={partners}
                loading={loadingList}
                pending={pending}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onStatus={onStatus}
                openModal={openModal}
                goBack={() => { setStatus(""); setQuery(""); }} />

        :

        <div>
            <section className="hero card" style={{ background: "linear-gradient(120deg, #fff 55%, var(--primary-soft))", marginBottom: 20 }}>
                <span className="eyebrow">{ROLES[user.status]}</span>
                <h1 style={{ fontSize: 28, marginTop: 6 }}>Bonjour {user.name} 👋</h1>
                <p style={{ color: "var(--muted)", margin: "8px 0 0" }}>
                    Vos soldes et commandes se mettent à jour en direct, dès qu'un téléphone du réseau fait une opération.
                </p>
            </section>

            {(user.status === "agg" || user.status === "pos") && <div className="stats" style={{ marginBottom: 24 }}>

                {user.status === "agg" && <button className="stat" onClick={() => openList("rec")}>
                    <span className="stat-icon"><FiUsers /></span>
                    <span className="stat-value"><CountUp value={user.recouvreurs} /></span>
                    <span className="stat-label">Recouvreurs</span>
                </button>}

                <button className="stat" onClick={() => openList("pos")}>
                    <span className="stat-icon orange"><FiShoppingBag /></span>
                    <span className="stat-value"><CountUp value={user.pos} /></span>
                    <span className="stat-label">Points de vente</span>
                </button>
            </div>}

            {wallets.length > 0 && <>
                <div className="page-head" style={{ marginBottom: 12 }}>
                    <div>
                        <h2 style={{ fontSize: 18 }}>Profils activés</h2>
                        <p>Soldes connus des SIM du téléphone d'envoi automatique.</p>
                    </div>
                </div>

                <div className="wallets">
                    {wallets.map(s => (
                        <div className="wallet" key={s.key}>
                            <img src={s.logo} alt="" />
                            <div>
                                <div className="wallet-name">{s.label}</div>
                                <div className="wallet-phone">{user[s.phone] || "—"}</div>
                                {Number.isFinite(user[s.balance])
                                    ? <div className="wallet-balance">{formatAmount(user[s.balance])} Fcfa</div>
                                    : <div className="wallet-balance is-empty">Solde pas encore reçu</div>}
                            </div>
                        </div>
                    ))}
                </div>
            </>}
        </div>
        }
    </div>
  )
}
