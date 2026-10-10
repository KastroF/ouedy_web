import React, { useContext, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { FaPlus } from "react-icons/fa";
import { FaUserEdit } from "react-icons/fa";
import { IoIosSend } from "react-icons/io";
import { IoSearchOutline, IoChevronBack } from "react-icons/io5";
import { AuthContext } from '../navigation/AuthProvider';
import Loading from './Loading';


export default function Partners({status, partners, loading, pending, userStatus, onChange, value, onStatus, openModal, goBack}) {

    const { user } = useContext(AuthContext);
    const body = useRef(null);

    // Les lignes arrivent en cascade à chaque nouvelle liste.
    useLayoutEffect(() => {
        if (loading || !body.current) return;
        const tween = gsap.from(body.current.children, { y: 10, opacity: 0, duration: 0.35, stagger: 0.025, ease: "power2.out", clearProps: "all" });
        return () => tween.kill();
    }, [partners, loading]);

    const label = status === "pos" ? "points de vente" : "recouvreurs";

  return (
    <div>
        <div className="page-head">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button className="icon-btn dark" onClick={goBack} aria-label="Retour" style={{ fontSize: 22 }}><IoChevronBack /></button>
                <div>
                    <span className="eyebrow">Réseau</span>
                    <h1>Liste des {label}</h1>
                </div>
            </div>
            <button className="btn btn-orange" style={{ height: 44 }} onClick={() => openModal(status, "plus")}>
                <FaPlus /> Ajouter
            </button>
        </div>

        <div className="card">
            <div className="toolbar">
                <label className="search">
                    <IoSearchOutline />
                    <input placeholder='Tapez le nom ou le numéro du partenaire…' value={value} onChange={onChange} />
                </label>
            </div>

            {loading ? <Loading label="Chargement…" /> : partners.length === 0 ? <div className="empty">Aucun partenaire trouvé.</div> :

            <div className="table-wrap">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Nom complet</th>
                            <th>Quartier</th>
                            <th>Téléphone</th>
                            <th>Statut</th>
                            <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody ref={body}>
                        {partners.map(item => (
                            <tr key={item._id}>
                                <td><strong>{item.name}</strong></td>
                                <td>{item.street}</td>
                                <td>{item.phone}</td>
                                <td>
                                    <button
                                        className={`pill-btn ${item.active ? "lock" : "unlock"}`}
                                        disabled={pending === item._id}
                                        onClick={() => onStatus(item._id, item.active)}>
                                        {pending === item._id ? "…" : item.active ? "Bloquer le compte" : "Débloquer le compte"}
                                    </button>
                                </td>
                                <td>
                                    <div className="actions">
                                        {item.status === "pos" && user.status === "agg" &&
                                            <button className="icon-btn dark" title="Faire un envoi" aria-label="Faire un envoi" onClick={() => openModal(item._id, "send")}><IoIosSend /></button>}
                                        <button className="icon-btn dark" title="Modifier" aria-label="Modifier" onClick={() => openModal(status, "edit", item._id)}><FaUserEdit /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>}
        </div>
    </div>
  )
}
