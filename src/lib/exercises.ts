import type { Exercise, GroupId, Category, Muscle, Level, Tracking, Gear } from "./types";
import { STRENGTH_DEFS } from "./exercises-strength";
import { PERFORMANCE_DEFS } from "./exercises-performance";

export const GROUPS: { id: GroupId; name: string; category: Category; description: string }[] = [
  { id: "borst", name: "Borst", category: "kracht", description: "Grote en kleine borstspier" },
  { id: "rug", name: "Rug", category: "kracht", description: "Lats, trapezius en onderrug" },
  { id: "schouders", name: "Schouders", category: "kracht", description: "Voorste, zijkant en achterste deltaspier" },
  { id: "armen", name: "Armen", category: "kracht", description: "Biceps, triceps en onderarmen" },
  { id: "benen", name: "Benen", category: "kracht", description: "Quadriceps en kuiten" },
  { id: "billen", name: "Billen & Hamstrings", category: "kracht", description: "Gluteus en achterkant bovenbeen" },
  { id: "core", name: "Core", category: "kracht", description: "Buikspieren, obliques en stabiliteit" },
  { id: "mobiliteit", name: "Mobiliteit", category: "mobiliteit", description: "Stretching, warming-up en foam rollen" },
  { id: "explosiviteit", name: "Explosiviteit", category: "voetbal", description: "Sprongkracht en power voor duels en kopballen" },
  { id: "snelheid", name: "Snelheid & Agility", category: "voetbal", description: "Acceleratie, topsnelheid en wendbaarheid" },
  { id: "conditie", name: "Conditie", category: "voetbal", description: "Uithoudingsvermogen en herhaald sprintvermogen" },
];

export const GROUP_NAME: Record<GroupId, string> = Object.fromEntries(
  GROUPS.map((g) => [g.id, g.name])
) as Record<GroupId, string>;

export const MUSCLE_NAME: Record<Muscle, string> = {
  chest: "Borst",
  shoulders: "Schouders",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Onderarmen",
  abs: "Buikspieren",
  obliques: "Obliques",
  quads: "Quadriceps",
  traps: "Trapezius",
  lats: "Latissimus",
  lowerback: "Onderrug",
  glutes: "Bilspieren",
  hamstrings: "Hamstrings",
  calves: "Kuiten",
  adductors: "Adductoren",
  hipflexors: "Heupbuigers",
};

export const CATEGORY_NAME: Record<Category, string> = {
  kracht: "Kracht",
  mobiliteit: "Mobiliteit",
  voetbal: "Performance",
};

export const GEAR_NAME: Record<Gear, string> = {
  lichaamsgewicht: "Lichaamsgewicht",
  dumbbells: "Dumbbells",
  barbell: "Barbell",
  kettlebell: "Kettlebell",
  kabel: "Kabel",
  machine: "Machine",
  bank: "Bank / box",
  elastiek: "Elastiek",
  stang: "Stang / ringen",
  bal: "Medicijnbal",
  veld: "Veld & pionnen",
  overig: "Overig",
};

const GEAR_RULES: [Gear, RegExp][] = [
  ["lichaamsgewicht", /lichaamsgewicht|muur|matje|deuropening|heuvel|traptree/i],
  ["dumbbells", /dumbbell/i],
  ["barbell", /barbell|ez-bar|stang \/|t-bar|landmine|trap bar|halterschijf|schijf/i],
  ["kettlebell", /kettlebell/i],
  ["kabel", /kabel|touw$/i],
  ["machine", /machine|slee|roeiapparaat|loopband|hometrainer|air bike|stairclimber|ghd/i],
  ["bank", /bank|box|verhoging/i],
  ["elastiek", /elastiek|band/i],
  ["stang", /optrekstang|dipstation|ringen|lage stang|parallettes|rek|paal/i],
  ["bal", /medicijnbal|slam ball|fitnessbal/i],
  ["veld", /pionnen|veld|loopladder|hordes|weg|zwembad|trap$/i],
];

/** Accessoires die geen eigen materiaalfilter nodig hebben */
const ACCESSORY = /^(halterschijven|touw \/ stang|touw|pad|v-greep|schijven \/ wig|audio-app|partner \/ app)$/i;

function gearFor(equipment: string[]): Gear[] {
  const out = new Set<Gear>();
  for (const e of equipment) {
    if (ACCESSORY.test(e)) {
      if (/touw \/ stang/i.test(e)) out.add("kabel");
      continue;
    }
    let hit = false;
    for (const [g, re] of GEAR_RULES) if (re.test(e)) { out.add(g); hit = true; }
    if (!hit) out.add("overig");
  }
  return [...out];
}

export type Def = [
  id: string,
  name: string,
  group: GroupId,
  primary: Muscle[],
  secondary: Muscle[],
  equipment: string[],
  level: Level,
  tracking: Tracking,
  rest: number,
  description: string,
  technique: string[],
  tips: string[],
];

const CAT: Record<GroupId, Category> = Object.fromEntries(
  GROUPS.map((g) => [g.id, g.category])
) as Record<GroupId, Category>;

const defs: Def[] = [
  // ───────── BORST ─────────
  ["bench-press", "Bankdrukken (barbell)", "borst", ["chest"], ["triceps", "shoulders"], ["Barbell", "Bank", "Rek"], "beginner", "weight", 150,
    "De koning van de bovenlichaamsoefeningen voor borstkracht en -massa.",
    ["Lig op de bank met ogen onder de stang, voeten plat op de grond.", "Pak de stang iets breder dan schouderbreedte en trek je schouderbladen naar achteren en omlaag.", "Laat de stang gecontroleerd zakken naar je onderste borst, ellebogen op ±45°.", "Druk explosief omhoog tot je armen gestrekt zijn zonder de ellebogen op slot te zetten."],
    ["Houd je billen op de bank.", "Laat de stang niet van je borst stuiteren.", "Train zwaar altijd met een spotter of safety-pins."]],
  ["incline-db-press", "Schuin bankdrukken (dumbbells)", "borst", ["chest"], ["shoulders", "triceps"], ["Dumbbells", "Verstelbare bank"], "beginner", "weight", 120,
    "Legt de nadruk op het bovenste deel van de borst met een grote bewegingsuitslag.",
    ["Zet de bank op 30–45°.", "Start met de dumbbells boven je borst, handpalmen naar voren.", "Laat ze zakken tot naast je borst met een lichte stretch.", "Druk ze omhoog en iets naar elkaar toe."],
    ["Een te steile bank verschuift het werk naar je schouders.", "Houd je polsen recht boven je ellebogen."]],
  ["db-fly", "Dumbbell flyes", "borst", ["chest"], ["shoulders"], ["Dumbbells", "Bank"], "beginner", "weight", 90,
    "Isolatieoefening die de borst onder stretch belast.",
    ["Lig op een vlakke bank met dumbbells boven je borst, handpalmen naar elkaar.", "Houd een lichte buiging in de ellebogen.", "Open je armen in een wijde boog tot je een stretch voelt.", "Breng de dumbbells via dezelfde boog terug omhoog."],
    ["Gebruik geen te zwaar gewicht: dit is geen drukbeweging.", "Ga niet dieper dan je schouders comfortabel toelaten."]],
  ["push-up", "Push-ups", "borst", ["chest"], ["triceps", "shoulders", "abs"], ["Lichaamsgewicht"], "beginner", "reps", 60,
    "Veelzijdige lichaamsgewichtoefening voor borst, schouders en triceps.",
    ["Plaats je handen iets breder dan schouderbreedte.", "Span buik en billen aan zodat je lichaam één rechte lijn vormt.", "Zak tot je borst bijna de grond raakt.", "Duw jezelf krachtig omhoog."],
    ["Laat je heupen niet doorzakken.", "Te zwaar? Doe ze op je knieën of tegen een bank."]],
  ["chest-dip", "Dips (borst)", "borst", ["chest"], ["triceps", "shoulders"], ["Dipstation"], "gemiddeld", "reps", 90,
    "Zware lichaamsgewichtoefening voor de onderste borst en triceps.",
    ["Steun op de dipstang met gestrekte armen.", "Leun iets naar voren met je bovenlichaam.", "Zak tot je bovenarmen ongeveer parallel aan de grond zijn.", "Duw jezelf terug omhoog."],
    ["Zak niet dieper dan je schouders toelaten.", "Voeg gewicht toe met een dipgordel als 12+ herhalingen makkelijk gaan."]],
  ["cable-crossover", "Cable crossover", "borst", ["chest"], ["shoulders"], ["Kabelstation"], "gemiddeld", "weight", 75,
    "Constante spanning op de borst door de kabel.",
    ["Zet de katrollen hoog en pak beide handvatten.", "Stap naar voren in een lichte spreidstand.", "Breng de handen in een boog naar elkaar toe voor je heupen.", "Laat gecontroleerd terugkomen tot een stretch in de borst."],
    ["Houd je ellebogen licht gebogen en gefixeerd.", "Knijp 1 seconde aan in de eindpositie."]],
  ["machine-chest-press", "Chest press machine", "borst", ["chest"], ["triceps", "shoulders"], ["Machine"], "beginner", "weight", 90,
    "Veilige en stabiele drukoefening, ideaal voor beginners en om tot falen te trainen.",
    ["Stel de stoel zo in dat de handvatten op borsthoogte zitten.", "Druk je rug tegen het kussen.", "Druk de handvatten naar voren tot je armen bijna gestrekt zijn.", "Laat gecontroleerd terugkomen."],
    ["Houd je schouders laag, weg van je oren.", "Gebruik de volle bewegingsuitslag."]],
  ["decline-bench", "Decline bankdrukken", "borst", ["chest"], ["triceps"], ["Barbell", "Decline bank"], "gemiddeld", "weight", 120,
    "Variant die de onderste borst extra belast.",
    ["Haak je benen onder de steunen van de decline bank.", "Pak de stang op schouderbreedte en til hem uit het rek.", "Laat zakken naar de onderkant van je borst.", "Druk terug omhoog."],
    ["Laat je altijd helpen bij het uitnemen van de stang.", "Houd je hoofd op de bank."]],

  // ───────── RUG ─────────
  ["deadlift", "Deadlift", "rug", ["lowerback", "glutes", "hamstrings"], ["traps", "lats", "quads", "forearms"], ["Barbell", "Halterschijven"], "gemiddeld", "weight", 180,
    "Volledige posterieure-keten oefening voor maximale kracht.",
    ["Sta met je middenvoet onder de stang, voeten op heupbreedte.", "Pak de stang net buiten je benen, schenen tegen de stang.", "Borst omhoog, rug neutraal, lats aangespannen.", "Duw de grond weg en strek heupen en knieën tegelijk tot je rechtop staat."],
    ["Rond je onderrug nooit.", "Houd de stang dicht tegen je lichaam.", "Zet de stang gecontroleerd neer; elke herhaling begint vanaf de grond."]],
  ["pull-up", "Pull-ups", "rug", ["lats"], ["biceps", "forearms"], ["Optrekstang"], "gemiddeld", "reps", 120,
    "De beste lichaamsgewichtoefening voor een brede rug.",
    ["Hang aan de stang met een bovenhandse greep iets breder dan schouderbreedte.", "Trek je schouderbladen omlaag.", "Trek jezelf op tot je kin boven de stang is.", "Laat gecontroleerd zakken tot gestrekte armen."],
    ["Vermijd zwaaien of kippen.", "Gebruik een elastiek of assisted machine als je nog geen 5 herhalingen haalt."]],
  ["chin-up", "Chin-ups", "rug", ["lats", "biceps"], ["forearms"], ["Optrekstang"], "gemiddeld", "reps", 120,
    "Optrekken met onderhandse greep: rug en extra biceps.",
    ["Pak de stang onderhands op schouderbreedte.", "Span je core aan en trek je schouders omlaag.", "Trek je borst richting de stang.", "Zak volledig uit."],
    ["Houd je ellebogen dicht bij je lichaam.", "Maak elke herhaling volledig."]],
  ["lat-pulldown", "Lat pulldown", "rug", ["lats"], ["biceps", "shoulders"], ["Kabelstation"], "beginner", "weight", 90,
    "Machine-variant van optrekken: perfect om rugbreedte op te bouwen.",
    ["Zet je knieën onder de kussens en pak de stang breed vast.", "Leun iets naar achteren.", "Trek de stang naar je bovenste borst door je ellebogen omlaag te drijven.", "Laat gecontroleerd terugkomen tot gestrekte armen."],
    ["Trek niet achter je nek.", "Gebruik je rug, niet alleen je armen."]],
  ["barbell-row", "Barbell row", "rug", ["lats", "traps"], ["biceps", "lowerback"], ["Barbell"], "gemiddeld", "weight", 120,
    "Zware roeibeweging voor een dikke, sterke rug.",
    ["Pak de stang op schouderbreedte en buig voorover tot je romp ±45° staat.", "Houd je rug recht en knieën licht gebogen.", "Trek de stang naar je navel.", "Laat gecontroleerd zakken."],
    ["Gebruik geen momentum met je onderrug.", "Knijp je schouderbladen samen bovenin."]],
  ["db-row", "Eenarmige dumbbell row", "rug", ["lats"], ["biceps", "traps"], ["Dumbbell", "Bank"], "beginner", "weight", 75,
    "Unilaterale roeioefening met grote bewegingsuitslag.",
    ["Steun met één knie en hand op een bank.", "Pak de dumbbell met je andere hand, arm gestrekt.", "Trek de dumbbell richting je heup.", "Laat gecontroleerd zakken met een stretch."],
    ["Houd je romp stil, draai niet open.", "Denk aan 'elleboog naar achterzak'."]],
  ["cable-row", "Seated cable row", "rug", ["lats", "traps"], ["biceps"], ["Kabelstation"], "beginner", "weight", 90,
    "Roeien aan de kabel voor rugdikte en houding.",
    ["Zit met je voeten tegen de steunen, knieën licht gebogen.", "Pak de V-greep met gestrekte armen.", "Trek de greep naar je buik terwijl je rechtop blijft zitten.", "Laat gecontroleerd terug, schouders naar voren."],
    ["Niet naar achteren zwaaien.", "Borst trots, schouders laag."]],
  ["t-bar-row", "T-bar row", "rug", ["lats", "traps"], ["biceps", "lowerback"], ["T-bar / Landmine"], "gemiddeld", "weight", 120,
    "Stabiele roeivariant die zwaar laden toelaat.",
    ["Ga over de stang staan en pak de handgreep.", "Buig voorover met een neutrale rug.", "Trek het gewicht naar je borst.", "Laat gecontroleerd zakken."],
    ["Houd je nek in lijn met je rug.", "Bouw gewicht geleidelijk op."]],
  ["back-extension", "Back extension", "rug", ["lowerback"], ["glutes", "hamstrings"], ["Hyperextensiebank"], "beginner", "reps", 60,
    "Versterkt de onderrug en billen voor een gezonde rug.",
    ["Zet je heupen op het kussen, voeten onder de steun.", "Kruis je armen voor je borst.", "Buig vanuit je heupen naar beneden.", "Kom omhoog tot je lichaam een rechte lijn vormt."],
    ["Niet overstrekken bovenin.", "Houd een schijf vast voor extra weerstand."]],
  ["shrug", "Shrugs", "rug", ["traps"], ["forearms"], ["Dumbbells"], "beginner", "weight", 60,
    "Isolatie voor de bovenste trapezius.",
    ["Sta rechtop met dumbbells langs je lichaam.", "Trek je schouders recht omhoog richting je oren.", "Houd 1 seconde vast.", "Laat gecontroleerd zakken."],
    ["Niet rollen met je schouders.", "Houd je armen ontspannen."]],

  // ───────── SCHOUDERS ─────────
  ["overhead-press", "Overhead press", "schouders", ["shoulders"], ["triceps", "traps", "abs"], ["Barbell"], "gemiddeld", "weight", 150,
    "Staand drukken boven het hoofd voor sterke schouders en een stabiele core.",
    ["Pak de stang net buiten schouderbreedte op borsthoogte.", "Span billen en buik aan.", "Druk de stang recht omhoog, hoofd iets naar achteren.", "Breng je hoofd onder de stang bij lockout."],
    ["Niet overstrekken in je onderrug.", "Houd je ellebogen iets voor de stang."]],
  ["seated-db-press", "Zittend dumbbell drukken", "schouders", ["shoulders"], ["triceps"], ["Dumbbells", "Verstelbare bank"], "beginner", "weight", 90,
    "Schouderpress met steun in de rug, ideaal voor hypertrofie.",
    ["Zet de bank bijna rechtop.", "Start met de dumbbells op schouderhoogte.", "Druk ze omhoog tot je armen bijna gestrekt zijn.", "Laat gecontroleerd zakken."],
    ["Houd je rug tegen de bank.", "Tik de dumbbells niet tegen elkaar bovenin."]],
  ["lateral-raise", "Lateral raises", "schouders", ["shoulders"], ["traps"], ["Dumbbells"], "beginner", "weight", 60,
    "Isolatie voor de zijkant van de schouder: zorgt voor brede schouders.",
    ["Sta rechtop met dumbbells langs je zij.", "Til ze zijwaarts op met licht gebogen ellebogen.", "Stop op schouderhoogte.", "Laat langzaam zakken."],
    ["Gebruik licht gewicht en geen swing.", "Leid met je ellebogen, niet met je handen."]],
  ["front-raise", "Front raises", "schouders", ["shoulders"], [], ["Dumbbells"], "beginner", "weight", 60,
    "Isolatie voor de voorste deltaspier.",
    ["Sta rechtop met dumbbells voor je bovenbenen.", "Til één of beide armen recht naar voren.", "Stop op ooghoogte.", "Laat gecontroleerd zakken."],
    ["Niet achterover leunen.", "Vaak al genoeg belast door drukoefeningen."]],
  ["reverse-fly", "Reverse flyes", "schouders", ["shoulders"], ["traps"], ["Dumbbells"], "beginner", "weight", 60,
    "Voor de achterste deltaspier en een betere houding.",
    ["Buig voorover met een rechte rug.", "Laat de dumbbells onder je borst hangen.", "Til ze zijwaarts op tot schouderhoogte.", "Laat langzaam zakken."],
    ["Houd je ellebogen licht gebogen.", "Kan ook op de pec-deck machine."]],
  ["face-pull", "Face pulls", "schouders", ["shoulders", "traps"], [], ["Kabelstation", "Touw"], "beginner", "weight", 60,
    "Gezonde schouders: achterste delt en rotator cuff.",
    ["Zet de kabel op gezichtshoogte met een touw.", "Pak het touw met duimen naar achteren.", "Trek het touw naar je gezicht en spreid de handen.", "Draai je handen naar buiten in de eindpositie."],
    ["Ellebogen hoog houden.", "Kies kwaliteit boven gewicht."]],
  ["arnold-press", "Arnold press", "schouders", ["shoulders"], ["triceps"], ["Dumbbells", "Bank"], "gemiddeld", "weight", 90,
    "Drukvariant met rotatie die alle delen van de schouder raakt.",
    ["Start met dumbbells voor je borst, handpalmen naar je toe.", "Druk omhoog terwijl je je handen naar buiten draait.", "Eindig met handpalmen naar voren boven je hoofd.", "Keer de beweging om naar beneden."],
    ["Beweeg vloeiend en gecontroleerd.", "Gebruik iets lichter gewicht dan bij een gewone press."]],

  // ───────── ARMEN ─────────
  ["barbell-curl", "Barbell curl", "armen", ["biceps"], ["forearms"], ["Barbell / EZ-bar"], "beginner", "weight", 75,
    "Basisoefening voor bicepsmassa.",
    ["Sta rechtop met de stang op heupbreedte vast, onderhands.", "Houd je ellebogen tegen je zij.", "Curl de stang omhoog tot je schouders.", "Laat gecontroleerd zakken."],
    ["Niet zwaaien met je romp.", "Volledig strekken onderin."]],
  ["hammer-curl", "Hammer curl", "armen", ["biceps", "forearms"], [], ["Dumbbells"], "beginner", "weight", 60,
    "Curl met neutrale greep voor brachialis en onderarmen.",
    ["Houd de dumbbells met je handpalmen naar elkaar.", "Ellebogen dicht bij je lichaam.", "Curl omhoog zonder je pols te draaien.", "Laat gecontroleerd zakken."],
    ["Kan afwisselend of tegelijk.", "Geen momentum gebruiken."]],
  ["preacher-curl", "Preacher curl", "armen", ["biceps"], [], ["EZ-bar", "Preacher bank"], "beginner", "weight", 60,
    "Strikte curl die valsspelen onmogelijk maakt.",
    ["Plaats je bovenarmen op het kussen.", "Pak de EZ-bar onderhands.", "Curl omhoog tot je biceps volledig aanspant.", "Laat langzaam zakken tot bijna gestrekt."],
    ["Niet hard uitstrekken onderin.", "Focus op de excentrische fase."]],
  ["incline-db-curl", "Incline dumbbell curl", "armen", ["biceps"], [], ["Dumbbells", "Verstelbare bank"], "gemiddeld", "weight", 60,
    "Belast de biceps in gestrekte positie voor maximale stretch.",
    ["Lig op een bank van ±45° met armen naar beneden hangend.", "Curl de dumbbells omhoog met handpalmen naar boven.", "Houd je ellebogen achter je lichaam.", "Laat langzaam zakken."],
    ["Licht gewicht volstaat.", "Laat je schouders niet naar voren komen."]],
  ["cable-curl", "Cable curl", "armen", ["biceps"], ["forearms"], ["Kabelstation"], "beginner", "weight", 60,
    "Constante spanning door de hele beweging.",
    ["Zet de kabel laag met een rechte stang.", "Sta rechtop, ellebogen tegen je zij.", "Curl de stang omhoog.", "Laat gecontroleerd terug."],
    ["Ideaal als finisher met hoge herhalingen.", "Knijp bovenin."]],
  ["triceps-pushdown", "Triceps pushdown", "armen", ["triceps"], [], ["Kabelstation", "Touw / stang"], "beginner", "weight", 60,
    "Populaire isolatieoefening voor de triceps.",
    ["Pak het touw of de stang aan de hoge kabel.", "Ellebogen tegen je zij.", "Druk naar beneden tot je armen gestrekt zijn.", "Laat gecontroleerd terugkomen tot 90°."],
    ["Beweeg alleen in je ellebogen.", "Spreid het touw onderin."]],
  ["skull-crusher", "Skull crushers", "armen", ["triceps"], [], ["EZ-bar", "Bank"], "gemiddeld", "weight", 75,
    "Liggende triceps extension voor massa.",
    ["Lig op een bank met de EZ-bar boven je borst.", "Buig je ellebogen en laat de stang zakken naar je voorhoofd.", "Houd je bovenarmen stil.", "Strek je armen weer."],
    ["Laat de stang iets achter je hoofd zakken voor meer stretch.", "Start licht: ellebogen zijn gevoelig."]],
  ["overhead-triceps", "Overhead triceps extension", "armen", ["triceps"], [], ["Dumbbell / kabel"], "beginner", "weight", 60,
    "Belast de lange kop van de triceps onder stretch.",
    ["Houd een dumbbell met beide handen boven je hoofd.", "Laat hem achter je hoofd zakken door je ellebogen te buigen.", "Houd je ellebogen naar voren gericht.", "Strek je armen weer volledig."],
    ["Span je core aan om niet hol te trekken.", "Werkt ook zittend."]],
  ["close-grip-bench", "Close-grip bankdrukken", "armen", ["triceps"], ["chest", "shoulders"], ["Barbell", "Bank"], "gemiddeld", "weight", 120,
    "Zware samengestelde oefening voor sterke triceps.",
    ["Pak de stang op schouderbreedte.", "Laat zakken naar je onderste borst met ellebogen dicht bij je lichaam.", "Druk explosief omhoog.", "Strek volledig uit."],
    ["Te smal pakken belast je polsen.", "Goed als hulpoefening voor bankdrukken."]],
  ["bench-dip", "Bench dips", "armen", ["triceps"], ["chest", "shoulders"], ["Bank"], "beginner", "reps", 60,
    "Eenvoudige tricepsoefening met lichaamsgewicht.",
    ["Steun met je handen op de rand van een bank achter je.", "Benen gestrekt of gebogen voor je.", "Zak tot je ellebogen ±90° gebogen zijn.", "Druk jezelf omhoog."],
    ["Blijf dicht bij de bank.", "Leg een schijf op je schoot om het zwaarder te maken."]],

  // ───────── BENEN ─────────
  ["back-squat", "Back squat", "benen", ["quads", "glutes"], ["hamstrings", "lowerback", "abs"], ["Barbell", "Squatrek"], "beginner", "weight", 180,
    "De basis voor sterke benen en een sterke onderlichaam.",
    ["Leg de stang op je bovenste trapezius en stap uit het rek.", "Voeten op schouderbreedte, tenen licht naar buiten.", "Zak door heupen en knieën tot je heupvouw onder je knie is.", "Kom krachtig omhoog met een rechte rug."],
    ["Knieën in lijn met je tenen.", "Adem in en zet je buik vast voor elke herhaling.", "Gebruik de safety bars."]],
  ["front-squat", "Front squat", "benen", ["quads"], ["glutes", "abs"], ["Barbell", "Squatrek"], "gevorderd", "weight", 180,
    "Squat met de stang voor op de schouders: rechte romp, veel quads.",
    ["Leg de stang op je voorste delts, ellebogen hoog.", "Voeten op schouderbreedte.", "Zak diep terwijl je romp rechtop blijft.", "Kom omhoog met je ellebogen hoog."],
    ["Mobiliteit in polsen en enkels is belangrijk.", "Gekruiste armen mag als alternatief."]],
  ["leg-press", "Leg press", "benen", ["quads", "glutes"], ["hamstrings"], ["Machine"], "beginner", "weight", 120,
    "Zware beentraining met weinig belasting op de rug.",
    ["Zit met je rug tegen het kussen, voeten op schouderbreedte op het platform.", "Ontgrendel de slede.", "Laat zakken tot je knieën ±90° gebogen zijn.", "Druk terug zonder je knieën op slot te zetten."],
    ["Laat je onderrug niet loskomen van het kussen.", "Hogere voetplaatsing = meer billen en hamstrings."]],
  ["bulgarian-split-squat", "Bulgarian split squat", "benen", ["quads", "glutes"], ["hamstrings"], ["Dumbbells", "Bank"], "gemiddeld", "weight", 90,
    "Unilaterale killer voor benen, balans en blessurepreventie.",
    ["Plaats je achterste voet op een bank.", "Houd dumbbells langs je zij.", "Zak recht naar beneden tot je achterste knie bijna de grond raakt.", "Duw jezelf omhoog via je voorste hiel."],
    ["Vind een stabiele voetafstand.", "Doe alle herhalingen per been, dan wisselen."]],
  ["walking-lunge", "Walking lunges", "benen", ["quads", "glutes"], ["hamstrings", "calves"], ["Dumbbells"], "beginner", "weight", 90,
    "Dynamische oefening voor benen en stabiliteit.",
    ["Sta rechtop met dumbbells langs je zij.", "Zet een grote stap naar voren.", "Zak tot beide knieën ±90° gebogen zijn.", "Duw af en stap door met het andere been."],
    ["Houd je romp rechtop.", "Tel herhalingen per been."]],
  ["leg-extension", "Leg extension", "benen", ["quads"], [], ["Machine"], "beginner", "weight", 60,
    "Isolatie van de quadriceps.",
    ["Stel het kussen in net boven je enkels.", "Pak de handvatten vast.", "Strek je benen volledig.", "Laat gecontroleerd zakken."],
    ["Knijp 1 seconde in gestrekte positie.", "Niet laten vallen."]],
  ["goblet-squat", "Goblet squat", "benen", ["quads", "glutes"], ["abs"], ["Dumbbell / kettlebell"], "beginner", "weight", 75,
    "Ideale squat om de techniek te leren.",
    ["Houd een dumbbell verticaal voor je borst.", "Voeten iets breder dan heupbreedte.", "Zak diep tussen je knieën.", "Kom omhoog en houd je borst trots."],
    ["Ellebogen tussen je knieën onderin.", "Rustig tempo naar beneden."]],
  ["hack-squat", "Hack squat", "benen", ["quads"], ["glutes"], ["Machine"], "gemiddeld", "weight", 120,
    "Machine-squat met veel focus op de quads.",
    ["Ga met je rug tegen het kussen staan, schouders onder de steunen.", "Voeten op schouderbreedte midden op het platform.", "Zak diep.", "Druk terug omhoog."],
    ["Laat je hielen niet loskomen.", "Diepte boven gewicht."]],
  ["step-up", "Step-ups", "benen", ["quads", "glutes"], ["calves"], ["Dumbbells", "Box / bank"], "beginner", "weight", 60,
    "Functionele unilaterale beenoefening.",
    ["Zet één voet volledig op een box.", "Duw jezelf omhoog via die hiel.", "Sta volledig rechtop op de box.", "Stap gecontroleerd terug."],
    ["Niet afzetten met je achterste been.", "Kies een box op kniehoogte."]],
  ["standing-calf-raise", "Staande kuitraises", "benen", ["calves"], [], ["Machine / dumbbells"], "beginner", "weight", 60,
    "Voor sterke en grote kuiten.",
    ["Sta met de bal van je voet op een verhoging.", "Laat je hielen zo diep mogelijk zakken.", "Kom zo hoog mogelijk op je tenen.", "Houd 1 seconde vast bovenin."],
    ["Pauzeer onderin om stuiteren te voorkomen.", "Hoge herhalingen werken goed."]],
  ["seated-calf-raise", "Zittende kuitraises", "benen", ["calves"], [], ["Machine"], "beginner", "weight", 60,
    "Richt zich op de soleus, de diepe kuitspier.",
    ["Zit met het kussen op je knieën.", "Ballen van je voeten op het platform.", "Laat je hielen zakken.", "Duw omhoog zo ver mogelijk."],
    ["Volledige bewegingsuitslag.", "Langzaam tempo."]],

  // ───────── BILLEN & HAMSTRINGS ─────────
  ["romanian-deadlift", "Roemeense deadlift", "billen", ["hamstrings", "glutes"], ["lowerback"], ["Barbell / dumbbells"], "gemiddeld", "weight", 120,
    "Topoefening voor hamstrings en billen met de nadruk op de stretch.",
    ["Sta rechtop met de stang voor je bovenbenen.", "Duw je heupen naar achteren met licht gebogen knieën.", "Laat de stang langs je benen zakken tot je een stretch in je hamstrings voelt.", "Duw je heupen naar voren om terug te komen."],
    ["Rug blijft neutraal.", "De stang blijft tegen je benen."]],
  ["hip-thrust", "Hip thrust", "billen", ["glutes"], ["hamstrings"], ["Barbell", "Bank", "Pad"], "beginner", "weight", 90,
    "Dé oefening voor sterke bilspieren en sprintkracht.",
    ["Zit met je bovenrug tegen een bank, stang op je heupen.", "Voeten plat op heupbreedte.", "Duw je heupen omhoog tot je lichaam een rechte lijn vormt van schouders tot knieën.", "Knijp je billen aan en laat gecontroleerd zakken."],
    ["Kin naar je borst.", "Scheenbenen verticaal in de eindpositie."]],
  ["leg-curl", "Leg curl", "billen", ["hamstrings"], ["calves"], ["Machine"], "beginner", "weight", 60,
    "Isolatie voor de hamstrings, belangrijk voor blessurepreventie.",
    ["Lig of zit in de machine met het kussen boven je hielen.", "Curl je hielen richting je billen.", "Knijp bovenin.", "Laat langzaam terugkomen."],
    ["Heupen blijven op het kussen.", "Langzame excentrische fase."]],
  ["glute-bridge", "Glute bridge", "billen", ["glutes"], ["hamstrings"], ["Lichaamsgewicht / schijf"], "beginner", "reps", 45,
    "Eenvoudige oefening om de bilspieren te activeren.",
    ["Lig op je rug met gebogen knieën.", "Duw je heupen omhoog via je hielen.", "Knijp je billen 2 seconden aan.", "Laat gecontroleerd zakken."],
    ["Ideaal als warming-up.", "Eenbenig maakt het zwaarder."]],
  ["good-morning", "Good morning", "billen", ["hamstrings", "lowerback"], ["glutes"], ["Barbell"], "gevorderd", "weight", 120,
    "Versterkt de hele achterketen.",
    ["Leg een stang op je bovenrug.", "Buig voorover vanuit je heupen met licht gebogen knieën.", "Zak tot je romp bijna parallel is.", "Kom terug omhoog."],
    ["Begin licht.", "Rug altijd neutraal."]],
  ["nordic-curl", "Nordic hamstring curl", "billen", ["hamstrings"], ["glutes"], ["Partner / bank"], "gevorderd", "reps", 120,
    "Bewezen effectief tegen hamstringblessures, essentieel voor voetballers.",
    ["Kniel met je hielen vastgezet.", "Houd je lichaam recht van knieën tot hoofd.", "Laat jezelf zo langzaam mogelijk naar voren vallen.", "Vang jezelf op met je handen en duw terug."],
    ["Focus op de langzame neerwaartse fase.", "Begin met 2–3 sets van 4–6."]],
  ["cable-kickback", "Cable kickback", "billen", ["glutes"], [], ["Kabelstation", "Enkelband"], "beginner", "weight", 45,
    "Isolatie voor de grote bilspier.",
    ["Bevestig een enkelband aan de lage kabel.", "Leun licht voorover en houd je vast.", "Trap je been naar achteren.", "Laat gecontroleerd terugkomen."],
    ["Niet hol trekken in je rug.", "Knijp bovenin."]],

  // ───────── CORE ─────────
  ["plank", "Plank", "core", ["abs"], ["obliques", "shoulders"], ["Lichaamsgewicht"], "beginner", "time", 45,
    "Statische oefening voor een sterke, stabiele romp.",
    ["Steun op je onderarmen en tenen.", "Ellebogen onder je schouders.", "Span buik en billen aan.", "Houd je lichaam in één rechte lijn."],
    ["Laat je heupen niet zakken of omhoog komen.", "Adem rustig door."]],
  ["side-plank", "Side plank", "core", ["obliques"], ["abs", "shoulders"], ["Lichaamsgewicht"], "beginner", "time", 45,
    "Zijwaartse stabiliteit voor de obliques.",
    ["Lig op je zij en steun op je onderarm.", "Til je heupen op.", "Houd je lichaam recht.", "Houd vast en wissel van kant."],
    ["Elleboog onder schouder.", "Duw je heup actief omhoog."]],
  ["hanging-leg-raise", "Hanging leg raise", "core", ["abs"], ["obliques", "forearms"], ["Optrekstang"], "gemiddeld", "reps", 60,
    "Uitdagende oefening voor de onderste buikspieren.",
    ["Hang aan een stang met gestrekte armen.", "Til je benen gestrekt of gebogen op.", "Kantel je bekken bovenin.", "Laat gecontroleerd zakken zonder te zwaaien."],
    ["Begin met knee raises.", "Vermijd zwaaien."]],
  ["cable-crunch", "Cable crunch", "core", ["abs"], [], ["Kabelstation", "Touw"], "beginner", "weight", 60,
    "Buikspieroefening met progressieve belasting.",
    ["Kniel voor de hoge kabel met het touw naast je hoofd.", "Rol je romp naar beneden.", "Breng je ellebogen naar je knieën.", "Rol terug omhoog."],
    ["Beweeg vanuit je buik, niet je heupen.", "Houd je heupen stil."]],
  ["russian-twist", "Russian twist", "core", ["obliques"], ["abs"], ["Medicijnbal / schijf"], "beginner", "reps", 45,
    "Rotatie-oefening voor de schuine buikspieren.",
    ["Zit met gebogen knieën en leun iets achterover.", "Houd een gewicht voor je borst.", "Draai je romp van links naar rechts.", "Tel elke kant als één herhaling."],
    ["Houd je rug recht.", "Voeten optillen maakt het zwaarder."]],
  ["ab-wheel", "Ab wheel rollout", "core", ["abs"], ["lats", "shoulders"], ["Ab wheel"], "gemiddeld", "reps", 60,
    "Een van de zwaarste anti-extensie oefeningen.",
    ["Kniel en pak het wieltje onder je schouders.", "Rol naar voren terwijl je buik aangespannen blijft.", "Ga zo ver als je zonder hol trekken kan.", "Trek jezelf terug met je buikspieren."],
    ["Niet doorzakken in je onderrug.", "Bouw de afstand langzaam op."]],
  ["dead-bug", "Dead bug", "core", ["abs"], [], ["Lichaamsgewicht"], "beginner", "reps", 45,
    "Core-stabiliteit met coördinatie, rugvriendelijk.",
    ["Lig op je rug met armen omhoog en knieën op 90°.", "Druk je onderrug in de grond.", "Strek tegelijk je tegenovergestelde arm en been.", "Wissel af."],
    ["Onderrug blijft op de grond.", "Langzaam en gecontroleerd."]],
  ["pallof-press", "Pallof press", "core", ["obliques", "abs"], [], ["Kabelstation / elastiek"], "beginner", "reps", 45,
    "Anti-rotatie oefening voor een stabiele romp in duels.",
    ["Sta zijwaarts naast de kabel op borsthoogte.", "Houd het handvat tegen je borst.", "Druk het recht naar voren zonder te draaien.", "Breng het terug naar je borst."],
    ["Heupen en schouders recht vooruit.", "Doe beide kanten."]],

  // ───────── VOETBAL: EXPLOSIVITEIT ─────────
  ["box-jump", "Box jumps", "explosiviteit", ["quads", "glutes"], ["calves", "hamstrings"], ["Plyo box"], "beginner", "reps", 90,
    "Verbetert sprongkracht en explosiviteit voor kopduels.",
    ["Sta op een halve meter van de box.", "Zwaai je armen naar achteren en zak kort in.", "Spring explosief op de box en land zacht met gebogen knieën.", "Stap rustig af."],
    ["Kwaliteit boven aantal: volledige rust tussen sprongen.", "Spring niet terug naar beneden."]],
  ["broad-jump", "Broad jumps", "explosiviteit", ["glutes", "quads"], ["hamstrings", "calves"], ["Lichaamsgewicht"], "beginner", "reps", 90,
    "Horizontale sprongkracht, direct gelinkt aan acceleratie.",
    ["Sta met voeten op heupbreedte.", "Zwaai je armen en zak in.", "Spring zo ver mogelijk naar voren.", "Land stabiel en houd de landing 2 seconden vast."],
    ["Meet je afstand om vooruitgang te volgen.", "Land met knieën boven je tenen."]],
  ["depth-jump", "Depth jumps", "explosiviteit", ["quads", "calves"], ["glutes"], ["Plyo box"], "gevorderd", "reps", 120,
    "Plyometrie voor reactieve kracht en korte grondcontacttijd.",
    ["Stap van een lage box (30–45 cm).", "Land op beide voeten.", "Spring direct zo hoog mogelijk omhoog.", "Land zacht."],
    ["Minimaliseer grondcontacttijd.", "Alleen uitvoeren als je fris bent."]],
  ["kb-swing", "Kettlebell swing", "explosiviteit", ["glutes", "hamstrings"], ["lowerback", "shoulders"], ["Kettlebell"], "beginner", "reps", 75,
    "Explosieve heupstrekking voor sprintkracht en conditie.",
    ["Sta met de kettlebell voor je, voeten breed.", "Hinge en zwaai de kettlebell tussen je benen.", "Strek je heupen explosief zodat de bel tot borsthoogte zwaait.", "Laat hem terugzwaaien en herhaal."],
    ["Het is een heupbeweging, geen squat.", "Armen zijn alleen 'touwen'."]],
  ["power-clean", "Power clean", "explosiviteit", ["glutes", "quads", "traps"], ["hamstrings", "shoulders"], ["Barbell"], "gevorderd", "weight", 150,
    "Olympische lift voor maximale power-ontwikkeling.",
    ["Start zoals een deadlift.", "Trek de stang tot boven je knieën.", "Strek explosief heupen, knieën en enkels en trek je schouders omhoog.", "Draai je ellebogen onder de stang en vang hem op je schouders."],
    ["Leer de techniek met een lege stang.", "Snelheid boven gewicht."]],
  ["med-ball-slam", "Medicine ball slam", "explosiviteit", ["abs", "lats"], ["shoulders", "triceps"], ["Slam ball"], "beginner", "reps", 60,
    "Explosieve full-body beweging voor bovenlichaam en core.",
    ["Houd de bal boven je hoofd op je tenen.", "Sla de bal met volle kracht op de grond.", "Gebruik je hele lichaam.", "Vang of pak de bal op en herhaal."],
    ["Gebruik een bal die niet stuitert.", "Maximaal tempo."]],
  ["split-squat-jump", "Split squat jumps", "explosiviteit", ["quads", "glutes"], ["calves"], ["Lichaamsgewicht"], "gemiddeld", "reps", 75,
    "Unilaterale explosiviteit en wissel­snelheid.",
    ["Sta in een lunge-positie.", "Spring explosief omhoog.", "Wissel in de lucht van been.", "Land zacht in de lunge en herhaal."],
    ["Tel herhalingen per been.", "Behoud de balans."]],
  ["single-leg-hop", "Single-leg hops", "explosiviteit", ["calves", "quads"], ["glutes"], ["Lichaamsgewicht"], "gemiddeld", "reps", 75,
    "Eenbenige reactieve kracht en stabiliteit, ideaal voor afzet en wendingen.",
    ["Sta op één been.", "Hop snel en laag naar voren.", "Land op de bal van je voet en hop direct door.", "Doe 5–6 hops, dan wisselen."],
    ["Knie boven de voet houden.", "Stop als de techniek verslechtert."]],

  // ───────── VOETBAL: SNELHEID & AGILITY ─────────
  ["sprint-20m", "Sprint 20 meter", "snelheid", ["quads", "hamstrings", "glutes"], ["calves"], ["Pionnen"], "beginner", "time", 120,
    "Maximale acceleratie over korte afstand, zoals in de wedstrijd.",
    ["Zet twee pionnen op 20 meter.", "Start vanuit een staande of 3-puntsstart.", "Sprint maximaal door de finish.", "Loop rustig terug en rust volledig."],
    ["Registreer je tijd in seconden (bijv. 3,2 s).", "Altijd goed opwarmen."]],
  ["flying-sprint", "Flying sprint 30 meter", "snelheid", ["hamstrings", "quads"], ["calves", "glutes"], ["Pionnen"], "gemiddeld", "time", 180,
    "Ontwikkelt topsnelheid met een aanloopzone.",
    ["Zet 20 m aanloop en 30 m sprintzone uit.", "Bouw rustig op in de aanloop.", "Sprint maximaal door de 30 m zone.", "Rust 3 minuten."],
    ["Ontspannen schouders en gezicht.", "Hoge knieën, actieve voetlanding."]],
  ["agility-ladder", "Loopladder drills", "snelheid", ["calves", "quads"], [], ["Loopladder"], "beginner", "time", 60,
    "Snelle voetjes en coördinatie.",
    ["Leg de loopladder neer.", "Doe variaties: two-in, lateraal, ickey shuffle.", "Kijk vooruit, niet naar je voeten.", "Herhaal 4–6 keer per variant."],
    ["Snelheid komt na techniek.", "Op de bal van je voeten blijven."]],
  ["t-drill", "T-drill", "snelheid", ["quads", "glutes"], ["calves", "obliques"], ["Pionnen"], "gemiddeld", "time", 120,
    "Test en training voor wendbaarheid: sprinten, zijwaarts en achterwaarts.",
    ["Zet 4 pionnen in een T (10 m lang, 5 m naar elke kant).", "Sprint naar voren, shuffle links, shuffle rechts.", "Shuffle terug naar het midden.", "Loop achteruit naar de start."],
    ["Raak elke pion aan.", "Registreer de tijd."]],
  ["shuttle-5-10-5", "Pro agility 5-10-5", "snelheid", ["quads", "glutes"], ["calves", "obliques"], ["Pionnen"], "beginner", "time", 90,
    "Richtingsveranderingen op maximale snelheid.",
    ["Zet 3 pionnen op 5 m afstand van elkaar.", "Sprint 5 m naar rechts, raak de lijn.", "Sprint 10 m naar links.", "Sprint 5 m terug door het midden."],
    ["Laag zwaartepunt bij het keren.", "Wissel de startkant af."]],
  ["a-skip", "A-skips", "snelheid", ["hamstrings", "calves"], ["quads", "abs"], ["Lichaamsgewicht"], "beginner", "time", 45,
    "Looptechniek-drill voor een efficiënte sprinthouding.",
    ["Skip met een hoge knie en actieve voetlanding.", "Gebruik een tegengestelde armzwaai.", "Blijf lang en rechtop.", "Doe 2×20 meter."],
    ["Ritme boven snelheid.", "Voet landt onder je heup."]],

  // ───────── VOETBAL: CONDITIE ─────────
  ["interval-4x4", "Intervallopen 4×4 min", "conditie", ["quads", "calves"], ["hamstrings", "glutes"], ["Veld / loopband"], "gemiddeld", "time", 180,
    "Bewezen methode om je VO2max en wedstrijdconditie te verhogen.",
    ["Warm 10 minuten op.", "Loop 4 minuten op 85–95% van je maximale hartslag.", "Loop of wandel 3 minuten rustig.", "Herhaal 4 keer."],
    ["Registreer per set de duur in seconden.", "Je moet nog net een paar woorden kunnen zeggen."]],
  ["shuttle-run", "Shuttle runs 20 m", "conditie", ["quads", "calves"], ["glutes"], ["Pionnen"], "beginner", "time", 90,
    "Herhaald sprintvermogen met richtingsveranderingen.",
    ["Zet pionnen op 20 meter.", "Sprint heen en weer gedurende 30–60 seconden.", "Rust 60–90 seconden.", "Herhaal 6–10 keer."],
    ["Keer met een lage houding.", "Houd het tempo constant over alle sets."]],
  ["burpee", "Burpees", "conditie", ["quads", "chest"], ["shoulders", "abs", "triceps"], ["Lichaamsgewicht"], "beginner", "reps", 60,
    "Full-body conditie-oefening die overal kan.",
    ["Zak door je knieën en zet je handen op de grond.", "Spring naar een plankpositie en doe een push-up.", "Spring je voeten terug naar je handen.", "Spring explosief omhoog met armen boven je hoofd."],
    ["Tempo hoog, techniek netjes.", "Laat de push-up weg om te schalen."]],
  ["sled-push", "Sled push", "conditie", ["quads", "glutes"], ["calves", "shoulders"], ["Slee"], "gemiddeld", "weight", 120,
    "Bouwt acceleratiekracht en conditie zonder excentrische belasting.",
    ["Pak de slee met gestrekte of gebogen armen.", "Leun voorover in een sprinthouding.", "Duw de slee met krachtige, korte passen.", "Push 15–20 meter."],
    ["Registreer het gewicht op de slee en de reps als meters.", "Houd je rug recht."]],
  ["jump-rope", "Touwtjespringen", "conditie", ["calves"], ["shoulders", "forearms"], ["Springtouw"], "beginner", "time", 60,
    "Verbetert voetsnelheid, ritme en kuitkracht.",
    ["Houd je ellebogen dicht bij je lichaam.", "Draai het touw vanuit je polsen.", "Spring laag op de bal van je voeten.", "Probeer variaties zoals dubbele sprongen."],
    ["Registreer de tijd per set.", "Kort grondcontact."]],
  ["yo-yo-intervals", "Yo-yo intermittent run", "conditie", ["quads", "hamstrings"], ["calves", "glutes"], ["Pionnen", "Audio-app"], "gevorderd", "time", 120,
    "Wedstrijdspecifieke intermittente conditie zoals bij profclubs.",
    ["Loop 2×20 m heen en terug op het signaal.", "Neem 10 seconden actieve rust na elke shuttle.", "Het tempo loopt steeds verder op.", "Stop wanneer je het signaal twee keer mist."],
    ["Registreer de totale duur in seconden.", "Gebruik als test elke 6 weken."]],
  ["rowing-intervals", "Roei-intervallen", "conditie", ["lats", "quads"], ["glutes", "biceps", "abs"], ["Roeiapparaat"], "beginner", "time", 90,
    "Gewrichtsvriendelijke conditietraining voor het hele lichaam.",
    ["Stel de weerstand in op 5–7.", "Roei 250–500 m op hoog tempo.", "Rust 60–90 seconden.", "Herhaal 6–8 keer."],
    ["Volgorde: benen, romp, armen.", "Registreer je tijd per interval."]],
];

const ALL_DEFS: Def[] = [...defs, ...STRENGTH_DEFS, ...PERFORMANCE_DEFS];

const BASE: Omit<Exercise, "alternatives">[] = ALL_DEFS.map(
  ([id, name, group, primary, secondary, equipment, level, tracking, rest, description, technique, tips]) => ({
    id,
    name,
    group,
    category: CAT[group],
    primary,
    secondary,
    equipment,
    level,
    tracking,
    rest,
    description,
    technique,
    tips,
    gear: gearFor(equipment),
  })
);

/** Alternatieven: zelfde categorie, overlappende primaire spieren; zelfde groep en registratietype wegen zwaarder. */
function alternativesFor(e: Omit<Exercise, "alternatives">): string[] {
  return BASE.filter((o) => o.id !== e.id && o.category === e.category)
    .map((o) => {
      const sharedP = o.primary.filter((m) => e.primary.includes(m)).length;
      const sharedS = o.secondary.filter((m) => e.primary.includes(m) || e.secondary.includes(m)).length;
      let score = sharedP * 3 + sharedS + (o.group === e.group ? 2 : 0) + (o.tracking === e.tracking ? 1 : 0);
      if (sharedP === 0) score = 0;
      return { id: o.id, score };
    })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .filter((x, i) => x.score >= 5 || i < 2)
    .slice(0, 6)
    .map((x) => x.id);
}

/** Vangnet: oefeningen met overlappende spieren (eerst zelfde groep). */
function fallbackFor(e: Omit<Exercise, "alternatives">): string[] {
  const mine = [...e.primary, ...e.secondary];
  return BASE.filter((o) => o.id !== e.id && [...o.primary, ...o.secondary].some((m) => mine.includes(m)))
    .sort((x, y) => Number(y.group === e.group) - Number(x.group === e.group))
    .slice(0, 2)
    .map((o) => o.id);
}

export const EXERCISES: Exercise[] = BASE.map((e) => {
  const alt = alternativesFor(e);
  return { ...e, alternatives: alt.length ? alt : fallbackFor(e) };
});

const MAP = new Map(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise | undefined {
  return MAP.get(id);
}

export const LEVEL_NAME: Record<Level, string> = {
  beginner: "Beginner",
  gemiddeld: "Gemiddeld",
  gevorderd: "Gevorderd",
};
