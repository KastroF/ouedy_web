import React, { useContext, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap';
import FormInput from '../components/FormInput';
import { FiPhone, FiLock } from "react-icons/fi";
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import OuedyLogo from '../components/OuedyLogo';
import { AuthContext } from '../navigation/AuthProvider';
import { useFetchFunctions } from '../infrasctructures/Functions';
import { SIGN_IN_URL } from '../infrasctructures/config';


export default function Home() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const {setToken, setUser} = useContext(AuthContext);
  const {postFunction} = useFetchFunctions();
  const root = useRef(null);

  useLayoutEffect(() => {

    const ctx = gsap.context(() => {

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".bubble", { scale: 0, opacity: 0, duration: 1.2, stagger: 0.15, ease: "elastic.out(1, 0.6)" })
        .from(".auth-word", { y: 30, opacity: 0, letterSpacing: "0.6em", duration: 0.9 }, 0.9)
        .from(".auth-sub", { opacity: 0, letterSpacing: "1.4em", duration: 0.9 }, 1.05)
        .from(".auth-tagline", { y: 16, opacity: 0, duration: 0.7 }, 1.2)
        .from(".auth-card > *", { y: 24, opacity: 0, duration: 0.6, stagger: 0.08, clearProps: "all" }, 0.3);

      // Les bulles flottent doucement en fond.
      gsap.to(".bubble", { y: "+=18", duration: 4, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.8, delay: 2 });

    }, root);

    return () => ctx.revert();

  }, []);


  const handleClick = () => {

    if(loading) return;

    setErrorMessage("");

    if(!username || !password){

      setErrorMessage("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);

    postFunction(SIGN_IN_URL, {phone: username, password: password.trim()}).then((data) => {

      if(!data){

        setLoading(false);
        setErrorMessage("Impossible de joindre le serveur, vérifiez votre connexion");
        return;
      }

      if(data.status !== 0){

        setLoading(false);
        setErrorMessage(data.message);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setToken(data.token);
    });
  }

  const onKeyDown = (e) => {
    if(e.key === "Enter") handleClick();
  }


  return (
    <div className='auth' ref={root}>

      <section className='auth-hero'>
        <span className='bubble b1' />
        <span className='bubble b2' />
        <span className='bubble b3' />

        <OuedyLogo size={150} radius={110} />
        <div className='auth-word'>OUEDY</div>
        <div className='auth-sub'>SERVICES</div>
        <p className='auth-tagline'>
          Fluidifiez le flux, maîtrisez votre réseau : points de vente, commandes et recouvrements, en temps réel.
        </p>
      </section>

      <section className='auth-form'>
        <div className='auth-card'>

          <div className='auth-mobile-logo'><OuedyLogo size={72} /></div>

          <span className='eyebrow'>Espace web</span>
          <h1>Votre allié au quotidien</h1>
          <p className='lead'>
            Avec <b>Ouedy Services</b>, centralisez, organisez et suivez votre réseau de points de vente, leurs commandes et leur comptabilité.
          </p>

          <FormInput isNumber={true} Icon={FiPhone} onChange={(e) => setUsername(e.target.value)} onKeyDown={onKeyDown} value={username} label="Numéro" placeholder="Entrez votre numéro" autoFocus />
          <FormInput password={true} Icon={FiLock} onChange={(e) => setPassword(e.target.value)} onKeyDown={onKeyDown} value={password} label="Mot de passe" placeholder="Saisissez votre mot de passe" />

          <Button onClick={handleClick} loading={loading} text={loading ? "Connexion…" : "Se connecter"} />

          {errorMessage ? <ErrorMessage errorMessage={errorMessage} /> : null}
        </div>
      </section>
    </div>
  )
}
