import type { Branch } from "./types";

/**
 * Standard Auto branches that support Trans002 (New Resident).
 * Bran017 (Special Plates) and Bran019 (Hold File) are excluded — they
 * only handle special transaction types.
 *
 * Lat/lng are parsed from the Google Maps `!3d<lat>!4d<lng>` markers
 * embedded in the data-mlink attributes from the official appointments page.
 */
export const BRANCHES: Branch[] = [
  {
    id: "Bran001",
    name: "Bay Area",
    address: "16603 Buccaneer Ln, Houston, TX 77062",
    lat: 29.5583422,
    lng: -95.1203662,
    mapsLink: "https://www.google.com/maps/place/16603+Buccaneer+Ln,+Houston,+TX+77062",
    email: "bayarea@tax.hctx.net",
  },
  {
    id: "Bran002",
    name: "Baytown",
    address: "701 W. Baker Rd, Baytown, TX 77521",
    lat: 29.7687356,
    lng: -94.9711336,
    mapsLink: "https://www.google.com/maps/place/701+W+Baker+Rd,+Baytown,+TX+77521",
    email: "baytown@tax.hctx.net",
  },
  {
    id: "Bran003",
    name: "Burnett Bayland",
    address: "6000 Chimney Rock Rd, Houston, TX 77081",
    lat: 29.7157619,
    lng: -95.4769499,
    mapsLink: "https://www.google.com/maps/place/6000+Chimney+Rock+Rd,+Houston,+TX+77081",
    email: "bellaire@tax.hctx.net",
  },
  {
    id: "Bran004",
    name: "Clay Road",
    address: "16715 Clay Road, Houston, TX 77084",
    lat: 29.8340447,
    lng: -95.6559054,
    mapsLink: "https://www.google.com/maps/place/16715+Clay+Rd,+Houston,+TX+77084",
    email: "clayroad@tax.hctx.net",
  },
  {
    id: "Bran005",
    name: "Cypress Hill",
    address: "4290 Cypress Hill Dr, Spring, TX 77388",
    lat: 30.0280671,
    lng: -95.4755803,
    mapsLink: "https://www.google.com/maps/place/4290+Cypress+Hill+Dr,+Spring,+TX+77388",
    email: "cypresswood@tax.hctx.net",
  },
  {
    id: "Bran006",
    name: "Humble",
    address: "7900 Will Clayton Pkwy, Humble, TX 77338",
    lat: 29.9789557,
    lng: -95.2663122,
    mapsLink: "https://www.google.com/maps/place/7900+Will+Clayton+Pkwy,+Humble,+TX+77338",
    email: "humble@tax.hctx.net",
  },
  {
    id: "Bran007",
    name: "Jim Fonteno",
    address: "14350 Wallisville Rd, Houston, TX 77049",
    lat: 29.8029673,
    lng: -95.1968075,
    mapsLink: "https://www.google.com/maps/place/14350+Wallisville+Rd,+Houston,+TX+77049",
    email: "jimfonteno@tax.hctx.net",
  },
  {
    id: "Bran008",
    name: "John Phelps",
    address: "101 S. Richey, Suite E, Pasadena, TX 77506",
    lat: 29.7118404,
    lng: -95.219133,
    mapsLink: "https://www.google.com/maps/place/101+S+Richey+St+e,+Pasadena,+TX+77506",
    email: "johnphelps@tax.hctx.net",
  },
  {
    id: "Bran009",
    name: "Kyle Chapman",
    address: "7330 Spencer Hwy, Pasadena, TX 77505",
    lat: 29.6618642,
    lng: -95.1257662,
    mapsLink: "https://www.google.com/maps/place/7330+Spencer+Hwy,+Pasadena,+TX+77505",
    email: "kylechapman@tax.hctx.net",
  },
  {
    id: "Bran010",
    name: "Mickey Leland",
    address: "7300 N. Shepherd Dr, Houston, TX 77091",
    lat: 29.8674594,
    lng: -95.4119203,
    mapsLink: "https://www.google.com/maps/place/Harris+County+Courthouse+Annex+31,+7300+N+Shepherd+Dr,+Houston,+TX+77091",
    email: "micheyleland@tax.hctx.net",
  },
  {
    id: "Bran011",
    name: "Palm Center",
    address: "5300 Griggs Rd, Houston, TX 77021",
    lat: 29.6959297,
    lng: -95.334556,
    mapsLink: "https://www.google.com/maps/place/5300+Griggs+Rd,+Houston,+TX+77021",
    email: "palmcenter@tax.hctx.net",
  },
  {
    id: "Bran012",
    name: "Raul Martinez",
    address: "1001 SGT Macario Garcia Dr, Houston, TX 77011",
    lat: 29.7429905,
    lng: -95.3020419,
    mapsLink: "https://www.google.com/maps/place/Ssgt,+1001+S+Sgt+Macario+Garcia+Dr,+Houston,+TX+77011",
    email: "raulmartinez@tax.hctx.net",
  },
  {
    id: "Bran013",
    name: "Scarsdale",
    address: "10851 Scarsdale Blvd, Houston, TX 77089",
    lat: 29.584351,
    lng: -95.2155739,
    mapsLink: "https://www.google.com/maps/place/10851+Scarsdale+Blvd,+Houston,+TX+77089",
    email: "scarsdale@tax.hctx.net",
  },
  {
    id: "Bran014",
    name: "Spring Branch",
    address: "1721 Pech Rd, Houston, TX 77055",
    lat: 29.8010227,
    lng: -95.4959293,
    mapsLink: "https://www.google.com/maps/place/1721+Pech+Rd,+Houston,+TX+77055",
    email: "springbranch@tax.hctx.net",
  },
  {
    id: "Bran015",
    name: "Tomball",
    address: "101 S. Walnut St, Tomball, TX 77375",
    lat: 30.0971711,
    lng: -95.6145227,
    mapsLink: "https://www.google.com/maps/place/101+Walnut+St,+Tomball,+TX+77375",
    email: "tomball@tax.hctx.net",
  },
  {
    id: "Bran016",
    name: "Downtown",
    address: "1001 Preston St, Houston, TX 77002",
    lat: 29.7615338,
    lng: -95.3607002,
    mapsLink: "https://www.google.com/maps/place/1001+Preston+St,+Houston,+TX+77002",
    email: "preston@tax.hctx.net",
  },
];

export const BRANCHES_BY_ID: Record<string, Branch> = Object.fromEntries(
  BRANCHES.map((b) => [b.id, b])
);

export function getBranch(id: string): Branch | undefined {
  return BRANCHES_BY_ID[id];
}
