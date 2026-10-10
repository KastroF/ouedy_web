import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from 'react'
import gsap from 'gsap';
import Select from 'react-select'
import { IoClose } from "react-icons/io5";
import { MdOutlineAttachMoney } from "react-icons/md";
import { IoHomeOutline } from "react-icons/io5";
import { TiPhoneOutline } from "react-icons/ti";
import { CiUser, CiLock } from "react-icons/ci";
import FormInput from './FormInput';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import { toast } from './Toaster';
import { AuthContext } from '../navigation/AuthProvider';
import { useFetchFunctions } from '../infrasctructures/Functions';
import { ADD_ORDER_URL, ADD_PARTNER_URL, UPDATE_PARTNER_URL, GET_SERVICE_STATUS_URL } from '../infrasctructures/config';
import { amounts, times, SERVICES } from '../constants/theme';
import { formatAmount } from '../infrasctructures/orders';

const PHONE_REGEX = /^(07[746]\d{6}|06[2560]\d{6})$/

// Le mot de passe d'un point de vente = chiffres 6 à 9 de son numéro principal (même règle que l'app mobile).
const pinFrom = (phone) => `${phone[5]}${phone[6]}${phone[7]}${phone[8]}`

const selectProps = { classNamePrefix: "rs", menuPortalTarget: document.body, styles: { menuPortal: (base) => ({ ...base, zIndex: 9999 }) } }

// mode : "send" (envoi à un point de vente), "plus" (ajout), "edit" (modification), "return" (remise d'espèces).
// position : "rec" ou "pos" pour l'ajout / la modification.
export default function Modal({ visible, mode, position, item, recs = [], onClose, onDone, onCash }) {

    if (!visible) return null

    return <ModalContent mode={mode} position={position} item={item || {}} recs={recs} onClose={onClose} onDone={onDone} onCash={onCash} />
}

function ModalContent({ mode, position, item, recs, onClose, onDone, onCash }) {

    const overlay = useRef(null);
    const dialog = useRef(null);
    const { token, user } = useContext(AuthContext);
    const { postFunction } = useFetchFunctions();

    const isEdit = mode === "edit";

    const [service, setService] = useState("");
    const [amount, setAmount] = useState("");
    const [amount3, setAmount3] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Un formulaire de modification part toujours de la fiche du partenaire, jamais du précédent.
    const [name, setName] = useState(isEdit ? item.name || "" : "");
    const [street, setStreet] = useState(isEdit ? item.street || "" : "");
    const [phone, setPhone] = useState(isEdit ? item.phone || "" : "");
    const [password, setPassword] = useState("");
    const [amPhone, setAmPhone] = useState(isEdit ? item.amPhone || "" : "");
    const [mmPhone, setMmPhone] = useState(isEdit ? item.mmPhone || "" : "");
    const [flashPhone, setFlashPhone] = useState(isEdit ? item.flashPhone || "" : "");
    const [expressPhone, setExpressPhone] = useState(isEdit ? item.expressPhone || "" : "");
    const [recId, setRecId] = useState(isEdit ? item.rec_id || "" : "");
    const [amount2, setAmount2] = useState(isEdit ? item.amount || null : null);
    const [time, setTime] = useState(isEdit ? item.time || 24 : 24);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.25 })
            gsap.fromTo(dialog.current, { y: 40, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.4)" })
            gsap.from(".dialog > *", { y: 12, opacity: 0, duration: 0.35, stagger: 0.04, delay: 0.12, ease: "power2.out", clearProps: "all" })
        })
        return () => ctx.revert()
    }, [])

    const close = () => {
        gsap.to(dialog.current, { y: 30, scale: 0.97, opacity: 0, duration: 0.22, ease: "power2.in" })
        gsap.to(overlay.current, { opacity: 0, duration: 0.25, onComplete: onClose })
    }

    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape") close() }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const fail = (message) => {
        setErrorMessage(message);
        setLoading(false);
    }

    const finish = (message) => {
        setLoading(false);
        toast(message);
        if (onDone) onDone();
        close();
    }

    // ---- Remise d'espèces sur un retour ----
    const onReturn = () => {

        if (!amount3) return fail("Veuillez remplir tous les champs");

        const somme = item.rest && item.rest > 0 ? item.rest : item.amount;

        if (parseInt(amount3) > parseInt(somme)) return fail("Le montant est supérieur au retour E-cash");

        Promise.resolve(onCash(item, amount3)).then((ok) => {
            if (ok === false) return fail("Une erreur s'est produite");
            finish("Remise enregistrée");
        })
    }

    // ---- Envoi : la commande part dans la file du téléphone d'envoi automatique ----
    const onSendOrder = async () => {

        if (!service || !amount) return fail("Veuillez sélectionner le service, et renseigner le montant");

        // Mêmes garde-fous que l'app mobile (PartnerDetails.js).
        if (parseInt(amount) < 10000) return fail("Le montant de la transaction ne peut être inférieur à 10 000 Fcfa");

        const svc = SERVICES.find(s => s.key === service);
        const balance = user[svc.balance];

        if (balance && parseInt(balance) < parseInt(amount)) return fail("Le solde de votre compte est insuffisant");

        const status = await postFunction(GET_SERVICE_STATUS_URL, { name: service }, token);

        if (!status || status.status !== 0) return fail("Une erreur s'est produite");
        if (!status.service || !status.service.status) return fail(`Contactez l'administrateur de l'application car le service ${svc.label} est actuellement suspendu`);

        const data = await postFunction(ADD_ORDER_URL, { type: service, amount, _id: item._id, phone: item[svc.phone], goodPhone: true }, token);

        if (data && data.status === 0) return finish("Commande enregistrée avec succès");

        fail("La commande n'a pas pu être enregistrée");
    }

    // ---- Ajout d'un recouvreur ou d'un point de vente ----
    const onAdd = () => {

        if (position === "rec") {

            if (!name || !phone || !password) return fail("Veuillez remplir tous les champs");
            if (password.length !== 4) return fail("Format de mot de passe invalide");
            if (!PHONE_REGEX.test(phone)) return fail("Format du numéro de téléphone invalide");

            postFunction(ADD_PARTNER_URL, { name, street, phone, password, status: "rec" }, token).then((data) => {
                if (data && data.status === 0) return finish(data.message);
                fail(data && data.message ? data.message : "Une erreur s'est produite");
            })

            return;
        }

        if (!(name && street && (amPhone || mmPhone || flashPhone || expressPhone) && recId && amount2 && time)) {
            return fail("Veuillez vérifier les champs obligatoires");
        }

        if ((amPhone && !PHONE_REGEX.test(amPhone)) || (mmPhone && !PHONE_REGEX.test(mmPhone))
            || (expressPhone && !PHONE_REGEX.test(expressPhone)) || (flashPhone && !PHONE_REGEX.test(flashPhone))) {
            return fail("Vérifier le(s) numéro(s) de téléphone; Format invalide");
        }

        // Numéro de connexion = premier numéro renseigné, dans cet ordre.
        const lePhone = amPhone || mmPhone || flashPhone || expressPhone;

        postFunction(ADD_PARTNER_URL, {
            name, street, amPhone, mmPhone, expressPhone, flashPhone,
            status: "pos", phone: lePhone, password: pinFrom(lePhone),
            time, amount: amount2, recId
        }, token).then((data) => {
            if (data && data.status === 0) return finish(data.message);
            fail(data && data.message ? data.message : "Une erreur s'est produite");
        })
    }

    // ---- Modification : on n'envoie que ce qui a changé ----
    const onValid = () => {

        const partner = item;
        const body = {};

        if (!name) return fail("Le nom est obligatoire");

        if (partner.name !== name) body.name = name;
        if ((partner.street || "") !== street) body.street = street;

        if (position === "rec") {

            if (phone !== (partner.phone || "")) {
                if (!PHONE_REGEX.test(phone)) return fail("Format du numéro de téléphone invalide");
                body.phone = phone;
            }

            if (password) {
                if (password.length !== 4) return fail("Format de mot de passe invalide");
                body.password = password;
            }

        } else {

            const phones = [["amPhone", amPhone], ["flashPhone", flashPhone], ["mmPhone", mmPhone], ["expressPhone", expressPhone]];

            for (const [, value] of phones) {
                if (value && !PHONE_REGEX.test(value)) return fail("Vérifier le(s) numéro(s) de téléphone; Format invalide");
            }

            for (const [field, value] of phones) {

                if ((partner[field] || "") !== value) {

                    body[field] = value;

                    // Si ce numéro servait à se connecter, le numéro de connexion et le code suivent.
                    if (partner[field] === partner.phone && value) {
                        body.phone = value;
                        body.password = pinFrom(value);
                    }
                }
            }

            if (partner.rec_id !== recId) body.rec_id = recId;
            if (partner.time !== time) body.time = time;
            if (partner.amount !== amount2) body.amount = amount2;
        }

        body._id = item._id;

        postFunction(UPDATE_PARTNER_URL, body, token).then((data) => {
            if (data && data.status === 0) return finish("Modification effectuée avec succès");
            fail(data && data.message ? data.message : "Une erreur s'est produite");
        })
    }

    const submit = () => {

        if (loading) return;

        setErrorMessage("");
        setLoading(true);

        if (mode === "return") return onReturn();
        if (mode === "send") return onSendOrder().catch(() => fail("Une erreur s'est produite"));
        if (mode === "edit") return onValid();
        return onAdd();
    }

    const who = position === "pos" ? "point de vente" : "recouvreur";

    const titles = {
        send: { title: `Envoi à ${item.name || ""}`, text: "Choisissez le service, saisissez le montant : la commande part directement au téléphone d'envoi automatique." },
        plus: { title: `Ajouter un ${who}`, text: "Saisissez les informations disponibles sur le partenaire à ajouter." },
        edit: { title: `Modifier ${item.name || "le partenaire"}`, text: "Modifiez les champs concernés puis enregistrez." },
        return: { title: "Remise des espèces", text: `Montant remis en espèces sur les ${formatAmount(item.rest && item.rest > 0 ? item.rest : item.amount)} Fcfa.` },
    }[mode] || { title: "", text: "" };

    const posPhones = [
        { key: "amPhone", label: "Numéro Airtel Money", value: amPhone, set: setAmPhone, hint: "Ex: 077010101" },
        { key: "mmPhone", label: "Numéro Moov Money", value: mmPhone, set: setMmPhone, hint: "Ex: 066010101" },
        { key: "flashPhone", label: "Numéro Flash Airtel", value: flashPhone, set: setFlashPhone, hint: "Ex: 077010101" },
        { key: "expressPhone", label: "Numéro Express Libertis", value: expressPhone, set: setExpressPhone, hint: "Ex: 066010101" },
    ].filter(p => user && user[p.key]);

    return (
        <div className="overlay" ref={overlay} onMouseDown={(e) => { if (e.target === overlay.current) close() }}>
            <div className="dialog" ref={dialog} role="dialog" aria-modal="true">

                <div className="dialog-head">
                    <div style={{ flex: 1 }}>
                        <h2>{titles.title}</h2>
                        <p>{titles.text}</p>
                    </div>
                    <button className="icon-btn dark" onClick={close} aria-label="Fermer"><IoClose /></button>
                </div>

                {mode === "send" && <>
                    <div className="choice-list">
                        {SERVICES.filter(s => item[s.phone]).map(s => (
                            <button key={s.key} className={`choice ${service === s.key ? "is-selected" : ""}`} onClick={() => setService(s.key)}>
                                <img src={s.logo} alt="" />
                                {s.label}
                            </button>
                        ))}
                    </div>
                    <FormInput isNumber onChange={(e) => setAmount(e.target.value)} label="Montant" placeholder="Montant minimal : 10 000 Fcfa" Icon={MdOutlineAttachMoney} value={amount} />
                </>}

                {mode === "return" &&
                    <FormInput isNumber onChange={(e) => setAmount3(e.target.value)} label="Montant" placeholder="Entrez le montant ici…" Icon={MdOutlineAttachMoney} value={amount3} autoFocus />
                }

                {(mode === "plus" || mode === "edit") && <>

                    <FormInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Entrez son nom ici" label={`Nom du ${who}`} Icon={CiUser} />
                    <FormInput value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Entrez le nom de son quartier" label="Quartier" Icon={IoHomeOutline} />

                    {position === "rec" && <>
                        <div className="section-title">Informations de connexion</div>
                        <FormInput isNumber value={phone} onChange={(e) => setPhone(e.target.value)} label="Numéro de connexion" placeholder="Le numéro qui lui permettra de se connecter" Icon={TiPhoneOutline} />
                        <FormInput password value={password} onChange={(e) => setPassword(e.target.value)} label={isEdit ? "Nouveau mot de passe (facultatif)" : "Mot de passe"} placeholder="4 chiffres" Icon={CiLock} />
                    </>}

                    {position === "pos" && <>

                        {posPhones.length > 0 && <div className="section-title">Numéros</div>}

                        {posPhones.map(p => (
                            <FormInput key={p.key} isNumber value={p.value} onChange={(e) => p.set(e.target.value)} label={p.label} placeholder={p.hint} Icon={TiPhoneOutline} />
                        ))}

                        <label className="label">Recouvreur</label>
                        <Select {...selectProps} options={recs} placeholder="Choisir un recouvreur" isDisabled={recs.length === 0}
                            value={recs.find(r => r.value === recId) || null} onChange={(e) => setRecId(e.value)} />

                        <label className="label">Montant maximum de commande</label>
                        <Select {...selectProps} options={amounts} placeholder="Choisir un plafond"
                            value={amounts.find(a => a.value === amount2) || null} onChange={(e) => setAmount2(e.value)} />

                        <label className="label">Heure maximale pour commander</label>
                        <Select {...selectProps} options={times}
                            value={times.find(t => t.value === time) || null} onChange={(e) => setTime(e.value)} />
                    </>}
                </>}

                <div className="dialog-actions">
                    <Button onClick={submit} loading={loading} text={mode === "edit" ? "Enregistrer" : mode === "send" ? "Envoyer" : "Valider"} />
                </div>

                {errorMessage && <ErrorMessage errorMessage={errorMessage} />}
            </div>
        </div>
    )
}
