const levels = [{
  level: 1,
  name: "Novice",
  expRequired: 100
}, {
  level: 2,
  name: "Apprenti",
  expRequired: 300
}, {
  level: 3,
  name: "Élève",
  expRequired: 600
}, {
  level: 4,
  name: "Aspirant",
  expRequired: 1000
}, {
  level: 5,
  name: "Aventurier",
  expRequired: 1500
}, {
  level: 6,
  name: "Explorateur",
  expRequired: 2100
}, {
  level: 7,
  name: "Guerrier",
  expRequired: 2800
}, {
  level: 8,
  name: "Vétéran",
  expRequired: 3600
}, {
  level: 9,
  name: "Champion",
  expRequired: 4500
}, {
  level: 10,
  name: "Héros",
  expRequired: 5500
}, {
  level: 11,
  name: "Élite",
  expRequired: 6600
}, {
  level: 12,
  name: "Commandant",
  expRequired: 7800
}, {
  level: 13,
  name: "Chevalier",
  expRequired: 9100
}, {
  level: 14,
  name: "Baron",
  expRequired: 10500
}, {
  level: 15,
  name: "Vicomte",
  expRequired: 12000
}, {
  level: 16,
  name: "Comte",
  expRequired: 13600
}, {
  level: 17,
  name: "Marquis",
  expRequired: 15300
}, {
  level: 18,
  name: "Duc",
  expRequired: 17100
}, {
  level: 19,
  name: "Archiduc",
  expRequired: 19000
}, {
  level: 20,
  name: "Prince",
  expRequired: 21000
}, {
  level: 21,
  name: "Souverain",
  expRequired: 23100
}, {
  level: 22,
  name: "Maître",
  expRequired: 25300
}, {
  level: 23,
  name: "Grand Maître",
  expRequired: 27600
}, {
  level: 24,
  name: "Légende",
  expRequired: 30000
}, {
  level: 25,
  name: "Mythique",
  expRequired: 32500
}, {
  level: 26,
  name: "Sentinelle",
  expRequired: 35100
}, {
  level: 27,
  name: "Champion Éternel",
  expRequired: 37800
}, {
  level: 28,
  name: "Titan",
  expRequired: 40600
}, {
  level: 29,
  name: "Gardien",
  expRequired: 43500
}, {
  level: 30,
  name: "Visionnaire",
  expRequired: 46500
}, {
  level: 31,
  name: "Sage",
  expRequired: 49600
}, {
  level: 32,
  name: "Oracle",
  expRequired: 52800
}, {
  level: 33,
  name: "Stratège",
  expRequired: 56100
}, {
  level: 34,
  name: "Tacticien",
  expRequired: 59500
}, {
  level: 35,
  name: "Architecte",
  expRequired: 63000
}, {
  level: 36,
  name: "Mentor",
  expRequired: 66600
}, {
  level: 37,
  name: "Virtuose",
  expRequired: 70300
}, {
  level: 38,
  name: "Prodige",
  expRequired: 74100
}, {
  level: 39,
  name: "Érudit",
  expRequired: 78000
}, {
  level: 40,
  name: "Alchimiste",
  expRequired: 82000
}, {
  level: 41,
  name: "Maître des Arcanes",
  expRequired: 86100
}, {
  level: 42,
  name: "Seigneur des Secrets",
  expRequired: 90300
}, {
  level: 43,
  name: "Conquérant",
  expRequired: 94600
}, {
  level: 44,
  name: "Dominant",
  expRequired: 99000
}, {
  level: 45,
  name: "Exécuteur",
  expRequired: 103500
}, {
  level: 46,
  name: "Chancelier",
  expRequired: 108100
}, {
  level: 47,
  name: "Vizir",
  expRequired: 112800
}, {
  level: 48,
  name: "Empereur",
  expRequired: 117600
}, {
  level: 49,
  name: "Régnant",
  expRequired: 122500
}, {
  level: 50,
  name: "Grand Régent",
  expRequired: 127500
}, {
  level: 51,
  name: "Seigneur Commandant",
  expRequired: 132600
}, {
  level: 52,
  name: "Maître Architecte",
  expRequired: 137800
}, {
  level: 53,
  name: "Champion Ultime",
  expRequired: 143100
}, {
  level: 54,
  name: "Légionnaire",
  expRequired: 148500
}, {
  level: 55,
  name: "Régent Éternel",
  expRequired: 154000
}, {
  level: 56,
  name: "Souverain Suprême",
  expRequired: 159600
}, {
  level: 57,
  name: "Avatar",
  expRequired: 165300
}, {
  level: 58,
  name: "Pionnier",
  expRequired: 171100
}, {
  level: 59,
  name: "Explorateur Suprême",
  expRequired: 177000
}, {
  level: 60,
  name: "Guide",
  expRequired: 183000
}, {
  level: 61,
  name: "Gardien Suprême",
  expRequired: 189100
}, {
  level: 62,
  name: "Protecteur",
  expRequired: 195300
}, {
  level: 63,
  name: "Défenseur",
  expRequired: 201600
}, {
  level: 64,
  name: "Harmonisateur",
  expRequired: 208000
}, {
  level: 65,
  name: "Équilibriste",
  expRequired: 214500
}, {
  level: 66,
  name: "Souverain des Cieux",
  expRequired: 221100
}, {
  level: 67,
  name: "Éclaireur",
  expRequired: 227800
}, {
  level: 68,
  name: "Visionnaire Ultime",
  expRequired: 234600
}, {
  level: 69,
  name: "Sage Ultime",
  expRequired: 241500
}, {
  level: 70,
  name: "Grand Oracle",
  expRequired: 248500
}, {
  level: 71,
  name: "Roi Stratège",
  expRequired: 255600
}, {
  level: 72,
  name: "Maître Tacticien",
  expRequired: 262800
}, {
  level: 73,
  name: "Grand Mentor",
  expRequired: 270100
}, {
  level: 74,
  name: "Héros Immortel",
  expRequired: 277500
}, {
  level: 75,
  name: "Grand Alchimiste",
  expRequired: 285000
}, {
  level: 76,
  name: "Roi des Arcanes",
  expRequired: 292600
}, {
  level: 77,
  name: "Grand Seigneur",
  expRequired: 300300
}, {
  level: 78,
  name: "Maître Conquérant",
  expRequired: 308100
}, {
  level: 79,
  name: "Commandant Ultime",
  expRequired: 316000
}, {
  level: 80,
  name: "Légende Suprême",
  expRequired: 324000
}, {
  level: 81,
  name: "Grand Dominant",
  expRequired: 332100
}, {
  level: 82,
  name: "Seigneur de Guerre",
  expRequired: 340300
}, {
  level: 83,
  name: "Maître Exécuteur",
  expRequired: 348600
}, {
  level: 84,
  name: "Architecte Suprême",
  expRequired: 357000
}, {
  level: 85,
  name: "Grand Vizir",
  expRequired: 365500
}, {
  level: 86,
  name: "Empereur Suprême",
  expRequired: 374100
}, {
  level: 87,
  name: "Grand Rédempteur",
  expRequired: 382800
}, {
  level: 88,
  name: "Avatar Suprême",
  expRequired: 391600
}, {
  level: 89,
  name: "Oracle Ultime",
  expRequired: 400500
}, {
  level: 90,
  name: "Héritier Divin",
  expRequired: 409500
}, {
  level: 91,
  name: "Champion des Cieux",
  expRequired: 418600
}, {
  level: 92,
  name: "Héros Divin",
  expRequired: 427800
}, {
  level: 93,
  name: "Légende Eternelle",
  expRequired: 437100
}, {
  level: 94,
  name: "Grand Gardien",
  expRequired: 446500
}, {
  level: 95,
  name: "Roi Suprême",
  expRequired: 456000
}, {
  level: 96,
  name: "Empereur Divin",
  expRequired: 465600
}, {
  level: 97,
  name: "Seigneur des Étoiles",
  expRequired: 475300
}, {
  level: 98,
  name: "Architecte Divin",
  expRequired: 485100
}, {
  level: 99,
  name: "Avatar Eternel",
  expRequired: 495000
}, {
  level: 100,
  name: "Dieu Suprême",
  expRequired: 505000
}];
const calculateLevel = (exp: number) => {
  for (let i = levels.length - 1; i >= 0; i--) {
    if (exp >= levels[i].expRequired) {
      return levels[i].level;
    }
  }
  return levels[0].level;
};
export {
  levels,
  calculateLevel,
};