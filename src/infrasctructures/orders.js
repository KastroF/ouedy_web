// Libellés et couleurs des commandes, autrefois recopiés dans Historique, Détails et Rapport.
// Les règles sont identiques à l'ancienne version ; seule la teinte est adoucie (tone = classe CSS).

export const orderStatus = (order) => {

    if (order.status === "recovery") return { label: "recouvrée", tone: "success" };
    if (order.status === "partial") return { label: "recouvrée partiellement", tone: "partial" };
    if (order.status === "initial" && order.read === true) return { label: "En attente de recouvrement", tone: "danger" };
    if (order.status === "initial") return { label: "En attente de recouvrement", tone: "warning" };
    if (order.status === "order") return { label: "commande", tone: "neutral" };
    if (order.status === "return") return { label: "retour", tone: "return" };

    return { label: order.status || "", tone: "neutral" };
};

export const ORDER_TYPES = {
    am: "Airtel Money",
    mm: "Moov Money",
    flash: "Flash Airtel",
    express: "Express Libertis",
};

export const orderType = (order) => ORDER_TYPES[order.type];

// Une ligne est cliquable (remise d'espèces) pour un retour non lu ou un reste à recouvrer.
export const isCashable = (order) =>
    (order.status === "return" && !order.read) || !!(order.read && order.rest && order.rest > 0);

export const formatAmount = (value) =>
    (Number(value) || 0).toLocaleString("fr-FR");

export const formatDate = (value) => {
    const d = new Date(value);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} à ${d.getHours()}h${String(d.getMinutes()).padStart(2, "0")}`;
};
