import airtel from "../assets/images/airtel.png"
import moov from "../assets/images/moov.jpg"
import flash from "../assets/images/flash.png"
import express from "../assets/images/images.png"

// Les quatre services : numéro et solde portent le même préfixe dans le profil (amPhone / amBalance…).
export const SERVICES = [
    { key: "am", label: "Airtel Money", phone: "amPhone", balance: "amBalance", logo: airtel },
    { key: "mm", label: "Moov Money", phone: "mmPhone", balance: "mmBalance", logo: moov },
    { key: "flash", label: "Flash Airtel", phone: "flashPhone", balance: "flashBalance", logo: flash },
    { key: "express", label: "Express Libertis", phone: "expressPhone", balance: "expressBalance", logo: express },
]

// Filtres de l'historique : la valeur est envoyée telle quelle au serveur ("Return" = les retours).
export const SERVICE_FILTERS = [
    {label: "Tout", value: "Tout"},
    {label: "Express", value: "express"},
    {label: "Flash Airtel", value: "flash"},
    {label: "Airtel Money", value: "am"},
    {label: "Moov Money", value: "mm"},
    {label: "Les retours", value: "Return"}
];

export const COLORS = {
    primary: "rgb(41, 89, 152)", 
    orange: "rgb(227, 115, 54)", 
    gray: "rgb(167, 167, 167)", 
    gray2: "rgb(245, 248, 252)", 
    light_blue: "rgb(220, 231, 244)", 
    middle_blue: "rgb(200, 219, 246)",
    other_blue: "rgb(164, 182, 210)",
    input_blue: "rgb(243, 247, 252)",
    gray3: "rgb(248, 250, 249)", 
    black: "rgb(52, 58, 69)", 
    red: "rgb(41, 89, 152)",  
    green: "rgb(136, 236, 122)", 
    pink: "rgb(220, 152, 154)", 

}


export const MONTHS = [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre',
  ];


  export const amounts = [

    {
        label: "0", 
        value: 1
    }, 
    {
        label: "200 000", 
        value: 200000
    }, 
    {
        label: "300 000", 
        value: 300000
    }, 
    {
        label: "400 000", 
        value: 400000
    }, 
    {
        label: "500 000", 
        value: 500000
    }, 
    {
        label: "1 000 000",  
        value: 1000000
    }, 
    {
        label: "1 500 000", 
        value: 1500000
    }, 
    {
        label: "2 000 000", //
        value: 2000000
    }, 
     {
          label: "3 000 000", //
          value: 3000000
      }, 
      {
          label: "5 000 000", //
          value: 5000000
      }, 
      {
          label: "10 000 000", //
          value: 10000000
      }
  ]
  
  export const times = [
   
    {
        label: "24H/24H", 
        value: 24
    }, 
    {
        label: "16H", 
        value: 16
    }, 
    {
        label: "17H", 
        value: 17
    }, 
    {
        label: "18H", 
        value: 18
    }, 
    {
        label: "19H", 
        value: 19
    }, 
    {
        label: "20H", 
        value: 20
    }, 
    {
        label: "21H", 
        value: 21
    }, 
    {
        label: "22H", 
        value: 22
    }, 
  
   
  ]