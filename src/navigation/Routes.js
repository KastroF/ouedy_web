import React, { useContext, useEffect } from 'react'
import { connectRealtime, disconnectRealtime, useUserChanged } from '../infrasctructures/realtime';
import { AuthContext } from './AuthProvider'
import DashRouter from './DashRouter';
import HomeRouter from './HomeRouter';
import Loading from '../components/Loading';


export default function Routes() {

  const {token, user, refreshUser} = useContext(AuthContext); 

  useEffect(() => {

    refreshUser();

  }, [refreshUser])

  // Même socket que l'app mobile : on reçoit en direct ce qui se passe sur tous les téléphones.
  useEffect(() => {

    if(!token) return;

    connectRealtime(token);

    return () => disconnectRealtime();

  }, [token])

  // Soldes ou profil modifiés côté serveur (SMS du téléphone d'envoi automatique, etc.).
  useUserChanged(() => refreshUser());

  if(!token) return <HomeRouter />

  if(!user) return <div className="splash"><Loading size={72} label="Chargement de votre espace…" /></div>

  return <DashRouter />
}
