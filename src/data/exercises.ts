import type { Exercise } from '../types';

export const BUILT_IN_EXERCISES: Exercise[] = [
  // =========================================================================
  // RINTA (12 liikettä)
  // =========================================================================
  {
    key: 'penkkipunnerrus-tanko',
    name: 'Penkkipunnerrus (tanko)',
    muscleGroup: 'Rinta',
    aliases: ['penkki', 'tasapenkki', 'bench', 'bench press', 'rinta', 'tankopenkki'],
    isCustom: false,
  },
  {
    key: 'penkkipunnerrus-kasipainot',
    name: 'Penkkipunnerrus (käsipainot)',
    muscleGroup: 'Rinta',
    aliases: ['kp penkki', 'käsipainopenkki', 'tasapenkki käsipainoilla', 'db bench'],
    isCustom: false,
  },
  {
    key: 'vinopenkki-tanko',
    name: 'Vinopenkki (tanko)',
    muscleGroup: 'Rinta',
    aliases: ['vinopenkki', 'incline bench', 'ylärinta tanko'],
    isCustom: false,
  },
  {
    key: 'vinopenkki-kasipainot',
    name: 'Vinopenkki (käsipainot)',
    muscleGroup: 'Rinta',
    aliases: ['vinopenkki kp', 'kp vinopenkki', 'incline dumbbell press', 'ylärinta'],
    isCustom: false,
  },
  {
    key: 'alaviistopenkki',
    name: 'Alaviistopenkki (tanko)',
    muscleGroup: 'Rinta',
    aliases: ['decline penkki', 'alarinta', 'alaviisto'],
    isCustom: false,
  },
  {
    key: 'rintapunnerrus-laite',
    name: 'Rintapunnerrus laitteessa',
    muscleGroup: 'Rinta',
    aliases: ['chest press', 'rintaprässi', 'laitepenkki', 'istumapenkki'],
    isCustom: false,
  },
  {
    key: 'vinorintapunnerrus-laite',
    name: 'Vinorintapunnerrus laitteessa',
    muscleGroup: 'Rinta',
    aliases: ['incline chest press', 'vino rintalaite', 'hammer vinopenkki'],
    isCustom: false,
  },
  {
    key: 'ristikkaisveto-taljassa',
    name: 'Ristikkäisveto taljassa',
    muscleGroup: 'Rinta',
    aliases: ['ristitalja', 'cable fly', 'cable crossover', 'taljalevitys', 'rinta talja'],
    isCustom: false,
  },
  {
    key: 'pec-deck',
    name: 'Pec deck -rintalaite',
    muscleGroup: 'Rinta',
    aliases: ['perhoslaite', 'flyes laite', 'rintalevitys laite', 'pecdec'],
    isCustom: false,
  },
  {
    key: 'vipunostot-maaten-kasipainot',
    name: 'Rintalevitys (käsipainot)',
    muscleGroup: 'Rinta',
    aliases: ['flyes', 'dumbbell fly', 'rintafly', 'levitys maaten'],
    isCustom: false,
  },
  {
    key: 'dippi-rinta',
    name: 'Dippi (rinta / etunoja)',
    muscleGroup: 'Rinta',
    aliases: ['dipit', 'dips', 'rintadippi', 'lisäpainodippi'],
    isCustom: false,
  },
  {
    key: 'etunojapunnerrus',
    name: 'Etunojapunnerrus',
    muscleGroup: 'Rinta',
    aliases: ['punnerrukset', 'push up', 'pushup'],
    isCustom: false,
  },

  // =========================================================================
  // YLÄSELKÄ (12 liikettä)
  // =========================================================================
  {
    key: 'ylatalja-levea-ote',
    name: 'Ylätalja (leveä ote)',
    muscleGroup: 'Yläselkä',
    aliases: ['ylätalja', 'lat pulldown', 'latsit', 'leveä ylätalja', 'selkä'],
    isCustom: false,
  },
  {
    key: 'ylatalja-kapea-ote',
    name: 'Ylätalja (kapea V-kahva)',
    muscleGroup: 'Yläselkä',
    aliases: ['kapea ylätalja', 'v-kahva ylätalja', 'close grip pulldown', 'selkä'],
    isCustom: false,
  },
  {
    key: 'leuanveto-myotaote',
    name: 'Leuanveto (myötäote)',
    muscleGroup: 'Yläselkä',
    aliases: ['leuat', 'leuanveto', 'pull up', 'pullup', 'lisäpainoleuat', 'selkä'],
    isCustom: false,
  },
  {
    key: 'leuanveto-vastaote',
    name: 'Leuanveto (vastaote)',
    muscleGroup: 'Yläselkä',
    aliases: ['leuat vastaotteella', 'chin up', 'chinup', 'kapeat leuat', 'selkä'],
    isCustom: false,
  },
  {
    key: 'kulmasoutu-tanko',
    name: 'Kulmasoutu (tanko)',
    muscleGroup: 'Yläselkä',
    aliases: ['kulmasoutu', 'tankosoutu', 'barbell row', 'bent over row', 'pendlay', 'selkä'],
    isCustom: false,
  },
  {
    key: 'kulmasoutu-kasipaino',
    name: 'Yhden käden kulmasoutu (käsipaino)',
    muscleGroup: 'Yläselkä',
    aliases: ['kp kulmasoutu', 'yhden käden soutu', 'käsipainosoutu', 'db row', 'selkä'],
    isCustom: false,
  },
  {
    key: 'alataljasoutu',
    name: 'Alataljasoutu',
    muscleGroup: 'Yläselkä',
    aliases: ['alatalja', 'soutu taljassa', 'seated cable row', 'v-kahva soutu', 'selkä'],
    isCustom: false,
  },
  {
    key: 't-tankosoutu',
    name: 'T-tankosoutu',
    muscleGroup: 'Yläselkä',
    aliases: ['t-bar row', 't-soutu', 't tanko', 'kulmasoutu t-tangolla', 'selkä'],
    isCustom: false,
  },
  {
    key: 'rintatuettu-soutu-laite',
    name: 'Rintatuettu soutu laitteessa',
    muscleGroup: 'Yläselkä',
    aliases: ['soutulaite', 'chest supported row', 'laite soutu', 'hammer soutu', 'selkä'],
    isCustom: false,
  },
  {
    key: 'ylaveto-suorin-kasin',
    name: 'Ylätaljapullover (suorin käsin)',
    muscleGroup: 'Yläselkä',
    aliases: ['straight arm pulldown', 'pullover taljassa', 'latsiveto suorin käsin', 'selkä'],
    isCustom: false,
  },
  {
    key: 'olankohautus-tanko',
    name: 'Olankohautus (tanko)',
    muscleGroup: 'Yläselkä',
    aliases: ['epäkkäät', 'shrugs', 'kohautus', 'traps', 'selkä'],
    isCustom: false,
  },
  {
    key: 'olankohautus-kasipainot',
    name: 'Olankohautus (käsipainot)',
    muscleGroup: 'Yläselkä',
    aliases: ['kp kohautukset', 'dumbbell shrugs', 'epäkkäät käsipainoilla', 'selkä'],
    isCustom: false,
  },

  // =========================================================================
  // ALASELKÄ (2 liikettä)
  // =========================================================================
  {
    key: 'maastaveto',
    name: 'Maastaveto',
    muscleGroup: 'Alaselkä',
    aliases: ['mave', 'perinteinen maastaveto', 'deadlift', 'dl', 'normimave', 'selkä'],
    isCustom: false,
  },
  {
    key: 'selanojennus',
    name: 'Selänojennus (selkäpenkki)',
    muscleGroup: 'Alaselkä',
    aliases: ['alaselkä', 'back extension', 'hyperextension', 'selkäpenkki', 'selkä'],
    isCustom: false,
  },

  // =========================================================================
  // ETUREIDET (8 liikettä)
  // =========================================================================
  {
    key: 'takakyykky',
    name: 'Takakyykky',
    muscleGroup: 'Etureidet',
    aliases: ['kyykky', 'tankokyykky', 'squat', 'back squat', 'jalkakyykky', 'jalat'],
    isCustom: false,
  },
  {
    key: 'etukyykky',
    name: 'Etukyykky',
    muscleGroup: 'Etureidet',
    aliases: ['front squat', 'etukyykky tanko', 'jalat'],
    isCustom: false,
  },
  {
    key: 'jalkaprassi',
    name: 'Jalkaprässi',
    muscleGroup: 'Etureidet',
    aliases: ['prässi', 'leg press', 'kelkkaprässi', 'jalat'],
    isCustom: false,
  },
  {
    key: 'hack-kyykky',
    name: 'Hack-kyykky',
    muscleGroup: 'Etureidet',
    aliases: ['hack', 'hack squat', 'kelkkakyykky', 'jalat'],
    isCustom: false,
  },
  {
    key: 'maljakyykky',
    name: 'Maljakyykky (käsipaino / kahvakuula)',
    muscleGroup: 'Etureidet',
    aliases: ['goblet squat', 'goblet', 'kahvakuulakyykky', 'jalat'],
    isCustom: false,
  },
  {
    key: 'bulgarialainen-askelkyykky',
    name: 'Bulgarialainen askelkyykky',
    muscleGroup: 'Etureidet',
    aliases: ['bulgarialainen', 'split squat', 'yhden jalan kyykky', 'bss', 'jalat'],
    isCustom: false,
  },
  {
    key: 'askelkyykky-kavellen',
    name: 'Askelkyykky kävellen',
    muscleGroup: 'Etureidet',
    aliases: ['askelkyykky', 'lunges', 'walking lunges', 'jalat'],
    isCustom: false,
  },
  {
    key: 'reiden-ojennus',
    name: 'Reiden ojennus laitteessa',
    muscleGroup: 'Etureidet',
    aliases: ['etureisi', 'leg extension', 'ojennuslaite', 'reidenojennus', 'jalat'],
    isCustom: false,
  },

  // =========================================================================
  // TAKAREIDET (3 liikettä)
  // =========================================================================
  {
    key: 'suorin-jaloin-maastaveto',
    name: 'Suorin jaloin maastaveto',
    muscleGroup: 'Takareidet',
    aliases: ['sjmv', 'rdl', 'romanian deadlift', 'romanialainen maastaveto', 'takareisi mave', 'jalat'],
    isCustom: false,
  },
  {
    key: 'reiden-koukistus-istuen',
    name: 'Reiden koukistus istuen',
    muscleGroup: 'Takareidet',
    aliases: ['takareisi istuen', 'seated leg curl', 'koukistuslaite', 'jalat'],
    isCustom: false,
  },
  {
    key: 'reiden-koukistus-maaten',
    name: 'Reiden koukistus maaten',
    muscleGroup: 'Takareidet',
    aliases: ['takareisi maaten', 'lying leg curl', 'koukistus maaten', 'jalat'],
    isCustom: false,
  },

  // =========================================================================
  // PAKARAT (3 liikettä)
  // =========================================================================
  {
    key: 'sumomaastaveto',
    name: 'Sumomaastaveto',
    muscleGroup: 'Pakarat',
    aliases: ['sumo', 'sumo mave', 'sumomave', 'sumo deadlift', 'jalat'],
    isCustom: false,
  },
  {
    key: 'lantionnosto-tanko',
    name: 'Lantionnosto (tanko)',
    muscleGroup: 'Pakarat',
    aliases: ['hip thrust', 'pakaranosto', 'pakarasilta', 'glute bridge', 'jalat'],
    isCustom: false,
  },
  {
    key: 'loitonnus-laitteessa',
    name: 'Lonkan loitonnus laitteessa',
    muscleGroup: 'Pakarat',
    aliases: ['loitonnus', 'abductor', 'pakaraloitonnus', 'jalat'],
    isCustom: false,
  },

  // =========================================================================
  // POHKEET (2 liikettä)
  // =========================================================================
  {
    key: 'pohjenousu-seisten',
    name: 'Pohjenousu seisten',
    muscleGroup: 'Pohkeet',
    aliases: ['pohkeet seisten', 'standing calf raise', 'pohkeet', 'jalat'],
    isCustom: false,
  },
  {
    key: 'pohjenousu-istuen',
    name: 'Pohjenousu istuen',
    muscleGroup: 'Pohkeet',
    aliases: ['pohkeet istuen', 'seated calf raise', 'jalat'],
    isCustom: false,
  },

  // =========================================================================
  // OLKAPÄÄT (11 liikettä)
  // =========================================================================
  {
    key: 'pystypunnerrus-tanko',
    name: 'Pystypunnerrus (tanko)',
    muscleGroup: 'Olkapäät',
    aliases: ['pystäri', 'ohp', 'overhead press', 'military press', 'sotilaspunnerrus'],
    isCustom: false,
  },
  {
    key: 'pystypunnerrus-kasipainot',
    name: 'Pystypunnerrus istuen (käsipainot)',
    muscleGroup: 'Olkapäät',
    aliases: ['kp pystäri', 'pystypunnerrus kp', 'db shoulder press', 'olkapääpunnerrus'],
    isCustom: false,
  },
  {
    key: 'pystypunnerrus-laite',
    name: 'Olkapääpunnerrus laitteessa',
    muscleGroup: 'Olkapäät',
    aliases: ['pystäri laite', 'shoulder press machine'],
    isCustom: false,
  },
  {
    key: 'arnold-punnerrus',
    name: 'Arnold-punnerrus',
    muscleGroup: 'Olkapäät',
    aliases: ['arnold press', 'arska punnerrus'],
    isCustom: false,
  },
  {
    key: 'vipunostot-sivulle-kasipainot',
    name: 'Vipunostot sivulle (käsipainot)',
    muscleGroup: 'Olkapäät',
    aliases: ['viparit', 'sivuviparit', 'lateral raise', 'sivuolkapäät'],
    isCustom: false,
  },
  {
    key: 'vipunostot-sivulle-talja',
    name: 'Vipunostot sivulle taljassa',
    muscleGroup: 'Olkapäät',
    aliases: ['taljaviparit', 'cable lateral raise', 'yhden käden vipunosto'],
    isCustom: false,
  },
  {
    key: 'vipunostot-sivulle-laite',
    name: 'Vipunostot sivulle laitteessa',
    muscleGroup: 'Olkapäät',
    aliases: ['viparilaite', 'lateral raise machine'],
    isCustom: false,
  },
  {
    key: 'vipunostot-eteen',
    name: 'Vipunostot eteen',
    muscleGroup: 'Olkapäät',
    aliases: ['etuviparit', 'front raise', 'etuolkapäät'],
    isCustom: false,
  },
  {
    key: 'vipunostot-taakse-kasipainot',
    name: 'Vipunostot taakse (käsipainot)',
    muscleGroup: 'Olkapäät',
    aliases: ['takaolkapäät kp', 'rear delt fly', 'takaviparit'],
    isCustom: false,
  },
  {
    key: 'takaolkapaa-laite',
    name: 'Takaolkapäälaite (reverse pec deck)',
    muscleGroup: 'Olkapäät',
    aliases: ['reverse pec deck', 'takaolkapäät laite', 'rear delt machine'],
    isCustom: false,
  },
  {
    key: 'face-pull',
    name: 'Face pull (kasvoveto taljassa)',
    muscleGroup: 'Olkapäät',
    aliases: ['facepull', 'kasvoveto', 'naruvipari taakse', 'takaolkapää talja'],
    isCustom: false,
  },

  // =========================================================================
  // HAUIS (7 liikettä)
  // =========================================================================
  {
    key: 'hauiskaanto-kasipainot',
    name: 'Hauiskääntö (käsipainot)',
    muscleGroup: 'Hauis',
    aliases: ['hauis', 'kp hauis', 'dumbbell curl', 'bicep curl', 'kädet'],
    isCustom: false,
  },
  {
    key: 'hauiskaanto-mutkatanko',
    name: 'Hauiskääntö (mutkatanko)',
    muscleGroup: 'Hauis',
    aliases: ['ez-tanko hauis', 'mutkatanko', 'hauis tangolla', 'ez bar curl', 'kädet'],
    isCustom: false,
  },
  {
    key: 'hauiskaanto-suora-tanko',
    name: 'Hauiskääntö (suora tanko)',
    muscleGroup: 'Hauis',
    aliases: ['tankohauis', 'barbell curl', 'hauiskääntö tangolla', 'kädet'],
    isCustom: false,
  },
  {
    key: 'vasarakaanto',
    name: 'Vasarakääntö (käsipainot)',
    muscleGroup: 'Hauis',
    aliases: ['hammer curl', 'hammerit', 'vasarahauis', 'kädet'],
    isCustom: false,
  },
  {
    key: 'scott-hauis',
    name: 'Scott-hauiskääntö',
    muscleGroup: 'Hauis',
    aliases: ['preacher curl', 'hauispenkki', 'scott penkki', 'kädet'],
    isCustom: false,
  },
  {
    key: 'hauiskaanto-alataljassa',
    name: 'Hauiskääntö alataljassa',
    muscleGroup: 'Hauis',
    aliases: ['taljahauis', 'cable curl', 'hauis taljassa', 'kädet'],
    isCustom: false,
  },
  {
    key: 'keskitetty-hauiskaanto',
    name: 'Hauiskääntö vinopenkillä (käsipainot)',
    muscleGroup: 'Hauis',
    aliases: ['incline curl', 'vinopenkkihauis', 'hauis vinopenkissä', 'kädet'],
    isCustom: false,
  },

  // =========================================================================
  // OJENTAJAT (6 liikettä)
  // =========================================================================
  {
    key: 'ojentajapunnerrus-taljassa-koysi',
    name: 'Ojentajapunnerrus taljassa (köysi)',
    muscleGroup: 'Ojentajat',
    aliases: ['ojentaja', 'ojentajat taljassa', 'pushdown', 'rope pushdown', 'köysiojentaja', 'kädet'],
    isCustom: false,
  },
  {
    key: 'ojentajapunnerrus-taljassa-tanko',
    name: 'Ojentajapunnerrus taljassa (suora/V-kahva)',
    muscleGroup: 'Ojentajat',
    aliases: ['ojentaja talja tanko', 'triceps pushdown', 'taljapunnerrus', 'kädet'],
    isCustom: false,
  },
  {
    key: 'ranskalainen-punnerrus',
    name: 'Ranskalainen punnerrus (mutkatanko)',
    muscleGroup: 'Ojentajat',
    aliases: ['ranskis', 'skull crusher', 'ojentajat maaten', 'kädet'],
    isCustom: false,
  },
  {
    key: 'ojentajapunnerrus-paan-yli',
    name: 'Ojentajapunnerrus pään yli (talja / kp)',
    muscleGroup: 'Ojentajat',
    aliases: ['overhead triceps extension', 'niskan takaa ojentaja', 'ojentaja pään yli', 'kädet'],
    isCustom: false,
  },
  {
    key: 'kapea-penkkipunnerrus',
    name: 'Kapea penkkipunnerrus',
    muscleGroup: 'Ojentajat',
    aliases: ['kapea penkki', 'close grip bench', 'ojentajapenkki', 'kädet'],
    isCustom: false,
  },
  {
    key: 'dippi-ojentajat',
    name: 'Ojentajadippi (pysty asento)',
    muscleGroup: 'Ojentajat',
    aliases: ['ojentajadippi', 'triceps dips', 'dippi kädet', 'kädet'],
    isCustom: false,
  },

  // =========================================================================
  // VATSA (10 liikettä)
  // =========================================================================
  {
    key: 'vatsarutistus-taljassa',
    name: 'Vatsarutistus taljassa',
    muscleGroup: 'Vatsa',
    aliases: ['vatsat taljassa', 'cable crunch', 'köysivatsat', 'vatsarutistus', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'jalkojen-nosto-riipunnasta',
    name: 'Jalkojen nosto riipunnasta',
    muscleGroup: 'Vatsa',
    aliases: ['jalannostot', 'hanging leg raise', 'alavatsa', 'riipuntavatsat', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'polvien-nosto-telineessa',
    name: 'Polvien nosto telineessä',
    muscleGroup: 'Vatsa',
    aliases: ['kapteenin tuoli', 'knee raise', 'polvennostot', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'vatsalaite',
    name: 'Vatsarutistus laitteessa',
    muscleGroup: 'Vatsa',
    aliases: ['vatsalaite', 'ab crunch machine', 'vatsaprässi', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'voimapyora',
    name: 'Voimapyörä',
    muscleGroup: 'Vatsa',
    aliases: ['ab wheel', 'ab roller', 'vatsapyörä', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'lankku',
    name: 'Lankku',
    muscleGroup: 'Vatsa',
    aliases: ['plank', 'hoover', 'lankutus', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'venalainen-kierto',
    name: 'Venäläinen kierto (painolla)',
    muscleGroup: 'Vatsa',
    aliases: ['russian twist', 'vinot vatsat', 'kiertovatsat', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'pallof-press',
    name: 'Pallof press taljassa',
    muscleGroup: 'Vatsa',
    aliases: ['pallof', 'kiertoesto', 'anti-rotation', 'kyljet talja', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'kylkirutistus-taljassa',
    name: 'Kylkitaivutus (käsipaino / talja)',
    muscleGroup: 'Vatsa',
    aliases: ['kyljet', 'side bend', 'vinot vatsalihakset', 'keskivartalo'],
    isCustom: false,
  },
  {
    key: 'istumaannousu-vinopenkki',
    name: 'Istumaannousu vinopenkissä',
    muscleGroup: 'Vatsa',
    aliases: ['decline sit up', 'vatsapenkki', 'situp', 'keskivartalo'],
    isCustom: false,
  },
];
