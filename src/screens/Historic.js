import React, { useState, useEffect, useContext, useRef } from 'react'
import { Outlet, useNavigate } from 'react-router-dom';
import Select from "react-select"
import { FiList } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import gsap from 'gsap';
import { useFetchFunctions } from '../infrasctructures/Functions';
import { GET_ORDER_URL, ADD_CASH_URL, GET_PENDING_URL, GET_LIST_URL } from '../infrasctructures/config';
import { useOrdersChanged } from '../infrasctructures/realtime';
import { isCashable, formatAmount } from '../infrasctructures/orders';
import { AuthContext } from '../navigation/AuthProvider';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import Item from '../components/Item';
import Pager from '../components/Pager';
import { useStagger, useFlash } from '../infrasctructures/animations';
import { SERVICE_FILTERS } from '../constants/theme';

const selectProps = { classNamePrefix: "rs", menuPortalTarget: document.body, styles: { menuPortal: (base) => ({ ...base, zIndex: 9999 }) } }


export default function Historic() {

    const navigate = useNavigate();
    const {token, user} = useContext(AuthContext);
    const {postFunction} = useFetchFunctions();
    const [orders, setOrders] = useState([]);
    const [goToOrders, setGoToOrders] = useState(false);
    const [startAt, setStartAt] = useState(0);
    const [type, setType] = useState("Tout");
    const [amount2, setAmount2] = useState(0);
    const [refresh, setRefresh] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentItem, setCurrentItem] = useState(null);
    const [middleStartAt, setMiddleStartAt] = useState(null);
    const [sum, setSum] = useState(0);
    const [summ, setSumm] = useState(null);
    const [viewList, setViewList] = useState(false);
    const [list, setList] = useState([]);
    const [loadList, setLoadList] = useState(false);
    const [final, setFinal] = useState([]);
    const [readsOnly, setReadsOnly] = useState(false);
    const listRef = useRef(null);
    const [flashId, flash] = useFlash();

    // Corps de la requête : identique pour la première page et la pagination.
    const query = (offset) => ({type: type === "Return" ? "Tout" : type, goToOrders, readsOnly, retour: type === "Return", startAt: offset, userStatus: user.status});

    // Première page + totaux (comme l'ancien chargement initial).
    const loadFirstPage = (silent) => {

        if(!silent) setLoading(true);

        postFunction(GET_ORDER_URL, query(0), token).then((data) => {

            if(data && data.status === 0){

                setStartAt(data.startAt);
                setOrders(data.orders);
                setAmount2(data.amount2);
                setFinal(data.final);

                let summm = 0;
                let rest = 0;
                for(let i of data.final){
                    summm += i.sum;
                    rest += i.retours;
                }

                setSumm(parseInt(summm) - parseInt(rest))
            }

            setLoading(false);
        })

        postFunction(GET_PENDING_URL, {status: user.status, web: true}, token).then((data) => {

            if(data && data.status === 0){
                setSum(data.sum);
            }
        })
    }

    // Une page donnée (boutons précédent / suivant).
    const loadPage = (offset, silent) => {

        if(!silent) setLoading(true);

        postFunction(GET_ORDER_URL, query(offset), token).then((data) => {

            if(data && data.status === 0){
                setStartAt(data.startAt);
                setOrders(data.orders);
                setAmount2(data.amount2);
            }

            setLoading(false);
        })
    }

  useEffect(() => {

    setMiddleStartAt(null);
    loadFirstPage(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh])

  // En direct : une commande a changé quelque part dans le réseau, on recharge la page affichée sans clignoter.
  useOrdersChanged((payload) => {

        if(middleStartAt){

            loadPage(middleStartAt, true);
            postFunction(GET_PENDING_URL, {status: user.status, web: true}, token).then((data) => {
                if(data && data.status === 0) setSum(data.sum);
            })

        }else{

            loadFirstPage(true);
        }

        if(payload && payload._id) flash(payload._id);
  });

  useStagger(listRef, [loading]);

  const handleChange = (e) => {

    setType(e.value);
    setRefresh(r => !r);
  }

  const handleClick = (text) => {

        if(text === "right" && startAt !== null){

            setMiddleStartAt(startAt);
            loadPage(startAt);
        }

        if(text === "left" && ((startAt === null && middleStartAt) || (startAt && startAt > 10))){

            setMiddleStartAt(parseInt(middleStartAt) - 10);
            loadPage(parseInt(middleStartAt) - 10);
        }
  }

  // Remise d'espèces : renvoie true / false à la fenêtre qui attend la réponse.
  const handleClick3 = (text, gain) => {

    return postFunction(ADD_CASH_URL, {_id: text._id, amount: parseInt(gain)}, token).then((data) => {

            if(!(data && data.status === 0)) return false;

            setOrders(old => old.map(item => {

                if(item.order._id !== text._id) return item;

                const item2 = {...item.order};

                item2.amount = item2.rest && item2.rest > 0 ? item2.amount : parseInt(item2.amount) - parseInt(gain)
                item2.rest = item2.rest && item2.rest > 0 ? parseInt(item2.rest) - parseInt(gain) : 0;
                item2.message = data.message;

                return {...item, order: item2};
            }));

            return true;
    })
  }


  const openList = () => {

    setViewList(true);
    setLoadList(true);

    postFunction(GET_LIST_URL, {status: user.status}, token).then((data) => {

        setLoadList(false);

        if(data && data.status === 0){
            setList(data.list);
        }
    })
  }

    return (
    <div>
        <Modal visible={!!currentItem} mode="return" item={currentItem} onClose={() => setCurrentItem(null)} onCash={handleClick3} />

        {viewList && <DebtDrawer list={list} loading={loadList} onClose={() => setViewList(false)} onPick={(id) => navigate(`details/${id}`)} />}

        <div className="page-head">
            <div>
                <span className="eyebrow">Suivi</span>
                <h1>Historique des commandes</h1>
            </div>
            <button className="btn btn-ghost" onClick={openList}><FiList /> Points qui doivent</button>
        </div>

        <div className="grid-2">

            <div className="card" style={{ position: "sticky", top: 0 }}>

                <label className="label" style={{ marginTop: 0 }}>Choix du service</label>
                <Select {...selectProps} options={SERVICE_FILTERS} onChange={handleChange} defaultValue={SERVICE_FILTERS[0]} />

                <button className={`toggle ${goToOrders ? "is-on" : ""}`} onClick={() => {setGoToOrders(!goToOrders); setRefresh(r => !r); }}>
                    <span>
                        <strong>{goToOrders ? "Les commandes non recouvrées" : "Recouvrées et non recouvrées"}</strong>
                        <small>N'afficher que les non recouvrées</small>
                    </span>
                    <span className="switch" />
                </button>

                <button className={`toggle ${readsOnly ? "is-on" : ""}`} onClick={() => {setReadsOnly(!readsOnly); setRefresh(r => !r)}}>
                    <span>
                        <strong>{readsOnly ? "Les commandes non confirmées" : "Toutes les commandes"}</strong>
                        <small>N'afficher que les non confirmées</small>
                    </span>
                    <span className="switch" />
                </button>

                <div style={{ marginTop: 14 }}>
                    <div className="kv"><span>Gains non recouvrés</span><strong>{formatAmount(amount2)} Fcfa</strong></div>
                    <div className="kv"><span>Espèces non remises</span><strong>{formatAmount(sum)} Fcfa</strong></div>

                    {final.map((item) => (
                        <div className="kv" key={item.id}>
                            <span><b style={{ color: "var(--text)" }}>{item.name}</b></span>
                            <strong>{formatAmount(item.sum)} − {formatAmount(item.retours)} Fcfa</strong>
                        </div>
                    ))}

                    {final.length > 0 && <div className="kv total"><span>Total</span><strong>{formatAmount(summ)} Fcfa</strong></div>}
                </div>
            </div>

            <div>
                {loading ? <Loading label="Chargement des commandes…" /> : orders.length === 0 ? <div className="card empty">Aucune commande pour ces filtres.</div> :
                    <div ref={listRef}>
                        {orders.map((item) => {
                            const clickable = isCashable(item.order);
                            return <Item item={item} key={item.order._id} clickable={clickable} flash={flashId === item.order._id} onClick={() => setCurrentItem(item.order)} />
                        })}
                    </div>
                }

                <Pager startAt={startAt} middleStartAt={middleStartAt} onPrev={() => handleClick("left")} onNext={() => handleClick("right")} />
            </div>
        </div>

        <Outlet />
    </div>
      )
}


function DebtDrawer({ list, loading, onClose, onPick }) {

    const overlay = useRef(null);
    const panel = useRef(null);

    useEffect(() => {
        gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
        gsap.fromTo(panel.current, { x: "100%" }, { x: 0, duration: 0.45, ease: "power3.out" });
    }, []);

    const close = () => {
        gsap.to(panel.current, { x: "100%", duration: 0.3, ease: "power2.in" });
        gsap.to(overlay.current, { opacity: 0, duration: 0.3, onComplete: onClose });
    };

    return (
        <div className="overlay drawer-overlay" ref={overlay} onMouseDown={(e) => { if (e.target === overlay.current) close() }}>
            <div className="drawer" ref={panel}>
                <div className="dialog-head">
                    <h2>Liste des points qui doivent</h2>
                    <button className="icon-btn dark" onClick={close} aria-label="Fermer"><IoClose /></button>
                </div>

                {loading ? <Loading label="Chargement…" /> : list.length === 0 ? <div className="empty">Personne ne doit rien.</div> :
                    <div className="debt-list card" style={{ padding: 8, marginTop: 14 }}>
                        {list.map((item, index) => (
                            <button key={item.id} onClick={() => onPick(item.id)}>
                                <span>{index + 1}. {item.name}</span>
                                <strong>{formatAmount(item.sum)} Fcfa</strong>
                            </button>
                        ))}
                    </div>
                }
            </div>
        </div>
    );
}
