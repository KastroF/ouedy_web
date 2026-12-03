import React, { useContext, useEffect, useRef, useState } from 'react'
import Select from 'react-select'
import { FiSearch } from "react-icons/fi";
import { AuthContext } from '../navigation/AuthProvider'
import { useFetchFunctions } from '../infrasctructures/Functions';
import { GET_RECS_URL, GET_REPORT_URL } from '../infrasctructures/config';
import { useOrdersChanged } from '../infrasctructures/realtime';
import { formatAmount } from '../infrasctructures/orders';
import { useStagger, useFlash } from '../infrasctructures/animations';
import Loading from '../components/Loading';
import Item from '../components/Item';
import Pager from '../components/Pager';

const selectProps = { classNamePrefix: "rs", menuPortalTarget: document.body, styles: { menuPortal: (base) => ({ ...base, zIndex: 9999 }) } }

// Valeur "name" attendue par /getreports pour chaque service.
const REPORT_SERVICES = {
    am: {label: "Airtel Money", value: "Airtel Money"},
    mm: {label: "Moov Money", value: "Moov Money"},
    flash: {label: "Flash Airtel", value: "Flash"},
    express: {label: "Express Libertis", value: "Express"},
};

// Tous les retours (tous services) des points sous la charge du collaborateur choisi.
const RETOUR = {label: "Retour", value: "Retour"};

const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// "AAAA-MM-JJ" → minuit UTC de ce jour (même valeur qu'avec les anciens champs JJ / MM / AAAA).
const toUTC = (value) => {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
};


export default function Report() {

    const {user, token} = useContext(AuthContext);
    const {laFonctionGet, postFunction} = useFetchFunctions()
    const [recs, setRecs] = useState([]);
    const [orders, setOrders] = useState([]);
    const [startAt, setStartAt] = useState(0);
    const [amount, setAmount] = useState(0);
    const [amount2, setAmount2] = useState(0);
    const [amount3, setAmount3] = useState(0);
    const [amount4, setAmount4] = useState(0);
    const [toPay, setToPay] = useState(0);
    const [service, setService] = useState("Airtel Money");
    const [recId, setRecId] = useState(user._id);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [middleStartAt, setMiddleStartAt] = useState(null);
    const [day1, setDay1] = useState(today);
    const [day2, setDay2] = useState(today);
    const [datee, setDatee] = useState(new Date());
    const [datee2, setDatee2] = useState(new Date());
    const [goToOrders] = useState(false);
    const listRef = useRef(null);
    const [flashId, flash] = useFlash();

    const services = [...(user.services || []).map(item => REPORT_SERVICES[item]).filter(Boolean), RETOUR];
    const isRetour = service === RETOUR.value;

    useEffect(() => {

        laFonctionGet(GET_RECS_URL, token).then((data) => {

                if(data && data.status === 0){
                    setRecs([{label: user.name, value: user._id}, ...data.recs.map(item => ({label: item.name, value: item._id}))]);
                }
        })

    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])

    const load = (offset, {silent, date1 = datee, date2 = datee2} = {}) => {

        if(!silent) setLoading(true);

        return postFunction(GET_REPORT_URL, {date1, date2, _id: recId, name: service, read: goToOrders, startAt: offset}, token).then((data) => {

           if(data && data.status === 0){

                   setOrders(data.orders.map(item => ({order: item, user_info: item.user_info})))
                   setAmount(data.amount);
                   setAmount2(data.cash);
                   setAmount3(data.amount1);
                   setAmount4(data.amount2);
                   setToPay(data.toPay || 0);
                   setStartAt(data.startAt);
           }

           setLoading(false);
       })
    }

    useEffect(() => {

        setMiddleStartAt(null);
        load(0);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [recId, service, goToOrders])

    // En direct : recouvrements et remises d'espèces apparaissent sans recharger la page.
    useOrdersChanged((payload) => {

        load(middleStartAt || 0, {silent: true});
        if(payload && payload._id) flash(payload._id);
    });

    useStagger(listRef, [loading]);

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

      const handleSearch = () => {

        if(!day1 || !day2) return alert("Veuillez renseigner les dates requises");

        const date1 = toUTC(day1);
        const date2 = toUTC(day2);

        if(date1 > date2) return alert("la Date1 doit être inférieure à la Date2");

        setDatee(date1);
        setDatee2(date2);
        setMiddleStartAt(null);
        setSearching(true);

        load(0, {date1, date2}).then(() => setSearching(false));
      }


  return (
    <div>
        <div className="page-head">
            <div>
                <span className="eyebrow">Comptabilité</span>
                <h1>Rapport</h1>
            </div>
        </div>

        <div className="grid-2">

            <div className="card" style={{ position: "sticky", top: 0 }}>

                <label className="label" style={{ marginTop: 0 }}>Collaborateur</label>
                <Select {...selectProps} options={recs} onChange={(e) => setRecId(e.value)} value={recs.find(item => item.value === recId) || null} placeholder="Chargement…" />

                <label className="label">Service</label>
                <Select {...selectProps} options={services} onChange={(e) => setService(e.value)} value={services.find(item => item.value === service) || null} placeholder="Choisir un service" />

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div>
                        <label className="label">Du</label>
                        <input type="date" className="native-input" value={day1} max={today()} onChange={(e) => setDay1(e.target.value)} />
                    </div>
                    <div>
                        <label className="label">Au</label>
                        <input type="date" className="native-input" value={day2} max={today()} onChange={(e) => setDay2(e.target.value)} />
                    </div>
                </div>

                <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={handleSearch} disabled={searching}>
                    {searching ? <span className="btn-spinner" /> : <FiSearch />} Rechercher
                </button>

                {isRetour ?
                <div style={{ marginTop: 14 }}>
                    <div className="kv"><span>Total des retours</span><strong>{formatAmount(amount)} Fcfa</strong></div>
                    <div className="kv"><span>Espèces à remettre (toutes dates)</span><strong>{formatAmount(toPay)} Fcfa</strong></div>
                </div> :
                <div style={{ marginTop: 14 }}>
                    <div className="kv"><span>Montant</span><strong>{formatAmount(amount)} Fcfa</strong></div>
                    <div className="kv"><span>Recouvrement cash</span><strong>{formatAmount(amount3)} Fcfa</strong></div>
                    <div className="kv"><span>Retours e-cash</span><strong>{formatAmount(amount4)} Fcfa</strong></div>
                    <div className="kv"><span>Espèces remises</span><strong>{formatAmount(amount2)} Fcfa</strong></div>
                </div>}
            </div>

            <div>
                {loading ? <Loading label="Chargement du rapport…" /> : orders.length === 0 ? <div className="card empty">{isRetour ? "Aucun retour sur cette période." : "Aucune opération sur cette période."}</div> :
                    <div ref={listRef}>
                        {orders.map((item) => <Item item={item} key={item.order._id} recId={recId} flash={flashId === item.order._id} />)}
                    </div>
                }

                <Pager startAt={startAt} middleStartAt={middleStartAt} onPrev={() => handleClick("left")} onNext={() => handleClick("right")} />
            </div>
        </div>
    </div>
  )
}
