// Ninety-six designs somebody has already looked at. The number is a salt that keeps the six in each group apart.
const ROWS = {
  "editorial":[["Sunday Supplement",1],["Long Read",1],["Letters to the Editor",7],["Above the Fold",31],["Corrections",188],["Second Edition",1509]],
  "swiss":[["Platform Nine",1],["Left Aligned",1],["Neutral Country",12],["Tidy Drawer",4],["The Grid Is Fine",590],["Twelve Columns",1504]],
  "technical":[["Man Page",1],["Exit Code Zero",1],["Spare Parts",2],["Night Deploy",45],["Dry Run",122],["Read Only",1514]],
  "warm":[["Kitchen Table",1],["Second Helping",1],["Wool Socks",5],["Open Late",6],["Good Neighbor",111],["Jam Jar",69]],
  "luxe":[["By Appointment",1],["Quiet Money",2],["Coat Check",7],["Third Espresso",8],["Velvet Rope",32],["No Price Shown",2501]],
  "brutal":[["Loading Dock",1],["Wet Concrete",1],["Shouting Politely",5],["Staple Gun",3],["Blunt Pencil",13],["Emergency Exit",846]],
  "playful":[["Rubber Duck",1],["Sugar Rush",4],["Paper Hat",1],["Bouncy Castle",58],["Sticky Fingers",2500],["Marble Run",2500]],
  "industrial":[["Forklift",1],["Hi-Vis",6],["Gross Weight",10],["Shift Change",70],["Steel Toe",41],["Mind the Crane",768]],
  "quiet":[["Empty Room",1],["Library Voice",5],["Sunday, Nine A.M.",9],["One Plant",42],["Low Tide",130],["Soft Close",1516]],
  "retro":[["Corner Shop",1],["Two for a Dollar",1],["B-Side",9],["Fresh Paint",3],["Matchbook",71],["Sold Out Twice",172]],
  "botanical":[["Pressed Fern",1],["Potting Shed",2],["Slow Compost",1],["Allotment",1],["Tea and Slugs",10],["Greenhouse",21]],
  "nocturne":[["Last Orders",1],["Cloakroom",1],["Back Row",5],["Blue Hour",8],["Sticky Floor",83],["One More Song",341]],
  "scholarly":[["Footnote Nine",1],["Reading Room",3],["Citation Needed",1],["Dust Jacket",2],["Office Hours",8],["Overdue",92]],
  "carnival":[["Big Top",1],["Confetti Budget",4],["Helter Skelter",1],["Brass Band",9],["Lucky Dip",2],["Plus One",726]],
  "civic":[["Replacement Bus",1],["Please Queue",1],["Platform Change",1],["Town Hall",17],["Form 12B",6],["Wet Floor",291]],
  "future":[["Next Tuesday",1],["Beep",1],["Warm Robot",22],["Ground Control",6],["Battery Low",43],["Test Flight",309]],
};
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const STYLES = Object.entries(ROWS).flatMap(([temperament, a]) => a.map(([name, salt]) => ({ slug: slug(name), name, salt, temperament })));
export const STYLE = Object.fromEntries(STYLES.map((s) => [s.slug, s]));
