import React, { createContext, useCallback, useState } from 'react'
import { GET_USER_URL } from '../infrasctructures/config';


export const AuthContext = createContext();

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch (e) {
    return null;
  }
};


export default function AuthProvider({children}) {

  // Lu dès le premier rendu : plus de flash de la page de connexion au rechargement.
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(readStoredUser);
  const [recss, setRecss] = useState([])

  // Recharge le profil (soldes, nombre de partenaires…) depuis le serveur.
  const refreshUser = useCallback(async () => {

    if(!token) return;

    try {

      const response = await fetch(GET_USER_URL, { headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` } });
      const data = await response.json();

      if(data && data.status === 0){
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      }

    } catch (e) {
      console.log(e);
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{
        token, 
        setToken, 
        user,
        setUser, 
        refreshUser,
        recss, 
        setRecss
    }} >
        {children}
    </AuthContext.Provider>
  )
}
