import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from './config';

// Même protocole que l'application mobile (ouedy/src/infrastructures/realtime.js) :
// le serveur place chaque utilisateur dans la room "user:<id>" et émet
// "order:changed" (commande créée / envoyée / recouvrée…) et "user:changed" (soldes mis à jour).

let socket = null;
let currentToken = null;
let removeBrowserListeners = null;
let connected = false;
const listeners = new Set();
const userListeners = new Set();
const statusListeners = new Set();

const emitToListeners = (payload) => {
    listeners.forEach(listener => listener(payload));
};

const setConnected = (value) => {
    connected = value;
    statusListeners.forEach(listener => listener(value));
};

export const connectRealtime = (token) => {

    if (!token || (socket && currentToken === token)) return;

    disconnectRealtime();
    currentToken = token;

    socket = io(API_URL, {
        transports: ["websocket"],
        auth: { token },
        reconnection: true,
        reconnectionDelay: 2000,
        reconnectionDelayMax: 10000
    });

    let hasConnectedOnce = false;

    socket.on("connect", () => {
        setConnected(true);
        // Après une coupure réseau, des événements ont pu être manqués : on force un rafraîchissement.
        if (hasConnectedOnce) {
            emitToListeners({ resync: true });
            userListeners.forEach(listener => listener({ resync: true }));
        }
        hasConnectedOnce = true;
    });

    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));

    socket.on("order:changed", emitToListeners);
    socket.on("user:changed", (payload) => userListeners.forEach(listener => listener(payload)));

    // Onglet resté en arrière-plan : le navigateur a pu geler la socket, on resynchronise au retour.
    const onVisible = () => {
        if (document.visibilityState === "visible") {
            emitToListeners({ resync: true });
        }
    };

    document.addEventListener("visibilitychange", onVisible);
    removeBrowserListeners = () => document.removeEventListener("visibilitychange", onVisible);
};

export const disconnectRealtime = () => {

    if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
        socket = null;
    }

    if (removeBrowserListeners) {
        removeBrowserListeners();
        removeBrowserListeners = null;
    }

    currentToken = null;
    setConnected(false);
};

// Appelle onChange (regroupé sur 400 ms) quand une commande concernée change.
// filter(payload) permet de ne réagir qu'aux commandes d'un agent précis ; les resync passent toujours.
export const useOrdersChanged = (onChange, filter) => {

    const onChangeRef = useRef(onChange);
    const filterRef = useRef(filter);

    onChangeRef.current = onChange;
    filterRef.current = filter;

    useEffect(() => {

        let timeout = null;

        const listener = (payload) => {

            if (!payload.resync && filterRef.current && !filterRef.current(payload)) return;

            clearTimeout(timeout);
            timeout = setTimeout(() => onChangeRef.current(payload), 400);
        };

        listeners.add(listener);

        return () => {
            listeners.delete(listener);
            clearTimeout(timeout);
        };
    }, []);
};

// Appelle onChange quand le serveur a modifié le profil de l'utilisateur (soldes mis à jour par un SMS).
export const useUserChanged = (onChange) => {

    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {

        const listener = (payload) => onChangeRef.current(payload);

        userListeners.add(listener);

        return () => {
            userListeners.delete(listener);
        };
    }, []);
};

// true tant que la socket est connectée : sert à l'indicateur « En direct ».
export const useRealtimeStatus = () => {

    const [value, setValue] = useState(connected);

    useEffect(() => {

        statusListeners.add(setValue);
        setValue(connected);

        return () => {
            statusListeners.delete(setValue);
        };
    }, []);

    return value;
};
