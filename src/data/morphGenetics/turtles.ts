import { txKey } from "@/lib/txKey";
import { SpeciesGenetics } from "./types";

export const turtleGenetics: SpeciesGenetics[] = [
  // ========== TESTUDO HERMANNI ==========
  {
    species: "Testudo hermanni",
    commonName: txKey("Tortue d'Hermann"),
    category: "turtle",
    genes: [
      { name: "Albino", inheritance: "recessive" },
      { name: "Leucistic", inheritance: "recessive" },
    ],
  },

  // ========== CENTROCHELYS SULCATA ==========
  {
    species: "Centrochelys sulcata",
    commonName: txKey("Tortue sillonnée"),
    category: "turtle",
    genes: [
      { name: "Ivory", inheritance: "recessive" },
      { name: "Albino", inheritance: "recessive" },
      { name: "Leucistic", inheritance: "recessive" },
    ],
  },

  // ========== TRACHEMYS SCRIPTA (Red Eared Slider) ==========
  {
    species: "Trachemys scripta",
    commonName: txKey("Tortue de Floride"),
    category: "turtle",
    genes: [
      { name: "Albino", inheritance: "recessive" },
      { name: "Leucistic", inheritance: "recessive" },
      { name: "Pastel", inheritance: "codominant", superForm: "Super Pastel" },
      { name: "Caramel", inheritance: "recessive" },
    ],
  },
];
