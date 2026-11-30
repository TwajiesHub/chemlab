const symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const names='Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium'.split(' ');
const mass=[1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40];
export const elements=symbols.map((symbol,i)=>({z:i+1,symbol,name:names[i]||symbol,mass:mass[i]??null}));
const rows=['1 . . . . . . . . . . . . . . . . 2','3 4 . . . . . . . . . . 5 6 7 8 9 10','11 12 . . . . . . . . . . 13 14 15 16 17 18','19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36','37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54','55 56 . 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86','87 88 . 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118'];
rows.forEach((r,y)=>r.split(' ').forEach((z,x)=>{if(z!=='.')Object.assign(elements[+z-1],{row:y+1,col:x+1});}));
for(let z=57;z<=71;z++)Object.assign(elements[z-1],{row:9,col:z-54});
for(let z=89;z<=103;z++)Object.assign(elements[z-1],{row:10,col:z-86});
const more='Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium'.split(' ');
more.forEach((name,i)=>elements[i+20].name=name);
const rest='Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium'.split(' ');
rest.push('Roentgenium','Copernicium','Nihonium','Flerovium','Moscovium','Livermorium','Tennessine','Oganesson');
rest.forEach((name,i)=>elements[i+71].name=name);
export function family(e){if(e.row>7)return 'inner';if(e.col===18)return 'noble';if(e.z===1||[6,7,8,15,16,34].includes(e.z))return 'nonmetal';if(e.col===17)return 'halogen';if(e.col===1||e.col===2)return 'reactive';if([5,14,32,33,51,52].includes(e.z))return 'metalloid';if(e.col>=3&&e.col<=12)return 'transition';return 'other';}
