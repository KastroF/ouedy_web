import React from 'react'
import { FaCheckDouble } from "react-icons/fa6";
import { FaThumbsUp } from "react-icons/fa";
import { orderStatus, orderType, formatAmount, formatDate } from '../infrasctructures/orders';

// Carte d'une commande. clickable : ouvre la remise d'espèces (retour non lu ou reste à recouvrer).
export default function Item({item, recId, clickable, onClick, flash}) {

  const order = item.order
  const status = orderStatus(order)

  return (
    <div onClick={clickable ? onClick : undefined}
         className={`order tone-${status.tone} ${clickable ? "is-clickable" : ""} ${flash ? "flash" : ""}`}>

        <div className="order-top">
            <div>
                <div className="order-name">{(item.user_info && item.user_info.name) ? item.user_info.name : "Inconnu"} · {order.phone}</div>
                <div className="order-sub">{item.user_info && item.user_info.street ? `Quartier : ${item.user_info.street}` : "Quartier non renseigné"}</div>
            </div>
            <span className="badge">{status.label}</span>
        </div>

        <div className="order-amounts">
            <div><small>Montant</small><strong>{formatAmount(order.amount)} Fcfa</strong></div>
            <div><small>Reste</small><strong>{formatAmount(order.rest)} Fcfa</strong></div>
            <div><small>Service</small><strong>{orderType(order)}</strong></div>
        </div>

        {order.recoveries && order.recoveries.length > 0 &&
            <ul className="order-recoveries">
                {order.recoveries.map((rec, index) => (
                    <li key={index}>
                        <span>
                            {index + 1}. Recouvrement de <strong>{formatAmount(rec.amount)} Fcfa</strong>{rec.return ? <strong> en retour e-cash</strong> : ""} le {formatDate(rec.date)}
                        </span>
                        {recId && rec.author_id === recId && <FaThumbsUp color="var(--success)" />}
                    </li>
                ))}
            </ul>
        }

        {order.message && <div className="order-message">{order.message}</div>}

        <div className="order-foot">
            <span>{formatDate(order.date)}</span>
            {order.read && <span className="read-mark"><FaCheckDouble /> Confirmée</span>}
        </div>
    </div>
  )
}
