import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Select from "react-select"
import gsap from 'gsap';
import { IoClose } from "react-icons/io5";
import { AuthContext } from '../navigation/AuthProvider';
import { useFetchFunctions } from '../infrasctructures/Functions';
import { GET_ORDER_URL } from '../infrasctructures/config';
import { useOrdersChanged } from '../infrasctructures/realtime';
import { formatAmount } from '../infrasctructures/orders';
import { useStagger, useFlash } from '../infrasctructures/animations';
import Item from '../components/Item';
import Loading from '../components/Loading';
import Pager from '../components/Pager';
import { SERVICE_FILTERS } from '../constants/theme';

const selectProps = { classNamePrefix: "rs", menuPortalTarget: document.body, styles: { menuPortal: (base) => ({ ...base, zIndex: 9999 }) } }

// Commandes d'un point de vente, ouvertes depuis « Points qui doivent ».
export default function Details() {

    const {id} = useParams();
    const navigate = useNavigate();
    const [filter, setFilter] = useState("Tout");
    const {user, token} = useContext(AuthContext);
    const [startAt, setStartAt] = useState(0);
    const {postFunction} = useFetchFunctions();
    const [amount2, setAmount2] = useState(null);
    const [amount, setAmount] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [middleStartAt, setMiddleStartAt] = useState(null);
    const overlay = useRef(null);
    const panel = useRef(null);
    const listRef = useRef(null);
    const [flashId, flash] = useFlash();

    const load = (offset, silent) => {

        if(!silent) setLoading(true);

        postFunction(GET_ORDER_URL, {type: filter !== "Return" ? filter : null, userStatus: user.status, startAt: offset, retour: filter === "Return",
           _id: id}, token).then((data) => {

              if(data && data.status === 0){
                  setOrders(data.orders);
                  setAmount(data.amount);
                  setAmount2(data.amount3)
                  setStartAt(data.startAt);
              }

              setLoading(false);
        })
    }

    useEffect(() => {

        setMiddleStartAt(null);
        load(0);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter, id]);

    // En direct, uniquement pour les commandes de ce point de vente.
    useOrdersChanged((payload) => {

        load(middleStartAt || 0, true);
        if(payload && payload._id) flash(payload._id);

    }, (payload) => payload.agent_id === id);

    useStagger(listRef, [loading]);

    useLayoutEffect(() => {
        gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
        gsap.fromTo(panel.current, { x: "100%" }, { x: 0, duration: 0.45, ease: "power3.out" });
    }, []);

    const close = () => {
        gsap.to(panel.current, { x: "100%", duration: 0.3, ease: "power2.in" });
        gsap.to(overlay.current, { opacity: 0, duration: 0.3, onComplete: () => navigate(-1) });
    };

    const handleClick = (text) => {

         if(text === "right" && startAt !== null){
             setMiddleStartAt(startAt);
             load(startAt);
         }

         if(text === "left" && ((startAt === null && middleStartAt) || (startAt && startAt > 10))){
             setMiddleStartAt(parseInt(middleStartAt) - 10);
             load(parseInt(middleStartAt) - 10);
         }
    }

    const name = orders[0] && orders[0].user_info && orders[0].user_info.name;

  return (
    <div className="overlay drawer-overlay" style={{ zIndex: 110 }} ref={overlay} onMouseDown={(e) => { if (e.target === overlay.current) close() }}>
        <div className="drawer" ref={panel}>

            <div className="dialog-head">
                <div style={{ flex: 1 }}>
                    <span className="eyebrow">Point de vente</span>
                    <h2>{name || "Détails"}</h2>
                </div>
                <button className="icon-btn dark" onClick={close} aria-label="Fermer"><IoClose /></button>
            </div>

            <div className="card" style={{ margin: "14px 0" }}>
                <label className="label" style={{ marginTop: 0 }}>Choix du service</label>
                <Select {...selectProps} options={SERVICE_FILTERS} onChange={(e) => setFilter(e.value)} defaultValue={SERVICE_FILTERS[0]} />

                <div className="kv total" style={{ marginTop: 14 }}>
                    <span>Dette</span>
                    <strong>{formatAmount(amount)} Fcfa{amount2 && amount2 > 0 ? ` − ${formatAmount(amount2)} Fcfa` : ""}</strong>
                </div>
            </div>

            {loading ? <Loading label="Chargement…" /> : orders.length === 0 ? <div className="card empty">Aucune commande.</div> :
                <div ref={listRef}>
                    {orders.map((item) => <Item item={item} key={item.order._id} flash={flashId === item.order._id} />)}
                </div>
            }

            <Pager startAt={startAt} middleStartAt={middleStartAt} onPrev={() => handleClick("left")} onNext={() => handleClick("right")} />
        </div>
    </div>
  )
}
