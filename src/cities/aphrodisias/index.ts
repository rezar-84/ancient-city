import type { CityPack } from '../types'
import type { Landmark } from '../../content/types'
import type { Character } from '../../content/characters'

const UNESCO = { title: 'UNESCO World Heritage List — Aphrodisias (1519)', url: 'https://whc.unesco.org/en/list/1519/' }
const OXFORD = { title: 'Aphrodisias Excavations (New York University / Oxford)', url: 'https://aphrodisias.classics.ox.ac.uk/' }

const landmarks: Landmark[] = [
  {
    id: 'temple-of-aphrodite',
    name: { en: 'Temple of Aphrodite', tr: 'Afrodit Tapınağı' },
    lat: 37.7097,
    lon: 28.7235,
    category: 'sacred',
    built: -30,
    until: 1200,
    period: { en: '1st c. BC – Byzantine basilica (c. AD 500)', tr: 'MÖ 1. yy – Bizans bazilikası (MS 500 dol.)' },
    summary: {
      en: 'Ionic octastyle marble temple of Aphrodite of Aphrodisias, later converted into a massive Christian basilica by moving its peristyle columns outward.',
      tr: 'Afrodisias Afroditi’ne adanmış İon düzeninde sekiz sütunlu mermer tapınak; geç antik dönemde sütun dizisi dışa kaydırılarak büyük bir bazilikaya dönüştürülmüştür.',
    },
    facts: {
      en: ['8 × 13 Ionic marble columns', '14 columns still stand today', 'Converted into a cathedral basilica around AD 500'],
      tr: ['8 × 13 İon düzeni mermer sütun', '14 sütunu bugün hâlâ ayaktadır', 'MS 500 civarında katedral bazilikasına dönüştürüldü'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'temple',
    builderOpts: { width: 22, depth: 36, columnHeight: 9.5, columnsFront: 8, columnsSide: 13 },
    rotation: 90,
    view: { bearing: 210, elev: 28, dist: 160 },
  },
  {
    id: 'tetrapylon',
    name: { en: 'Tetrapylon', tr: 'Tetrapylon' },
    lat: 37.7097,
    lon: 28.7252,
    category: 'gate',
    built: 200,
    until: 650,
    period: { en: 'Severan (c. AD 200)', tr: 'Severuslar dönemi (MS 200 dol.)' },
    summary: {
      en: 'Monumental sixteen-columned ceremonial gateway marking the approach from the main north–south avenue into the sanctuary of Aphrodite.',
      tr: 'Ana kuzey–güney caddesinden Afrodit kutsal alanına girişi belirleyen on altı sütunlu anıtsal tören kapısı.',
    },
    facts: {
      en: ['Four groups of four Corinthian columns', 'Re-erected (anastylosis) in 1983–1990 using ~85% original blocks'],
      tr: ['Dörtlü gruplar hâlinde 16 Korint sütunu', '1983–1990 arasında %85 özgün taşla ayağa kaldırıldı'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'massing',
    builderOpts: { width: 14, depth: 14, height: 11, material: 'marble' },
    rotation: 0,
    passable: true,
    view: { bearing: 225, elev: 24, dist: 110 },
  },
  {
    id: 'sebasteion',
    name: { en: 'Sebasteion', tr: 'Sebasteion' },
    lat: 37.7086,
    lon: 28.7251,
    category: 'sacred',
    built: 20,
    until: 620,
    period: { en: 'Julio-Claudian (AD 20–60)', tr: 'Julio-Claudian dönemi (MS 20–60)' },
    summary: {
      en: 'Processional sanctuary dedicated to Aphrodite and the Julio-Claudian emperors, flanked by two three-storey marble porticoes decorated with ~200 sculpted relief panels.',
      tr: 'Afrodit ve Julio-Claudian imparatorlarına adanmış tören yolu; iki yanında yaklaşık 200 kabartma panoyla bezeli üç katlı mermer portikler yer alır.',
    },
    facts: {
      en: ['90 m long, 14 m wide paved processional court', 'Reliefs depict Greek myths and Roman imperial victories'],
      tr: ['90 m uzunluğunda, 14 m genişliğinde tören avlusu', 'Kabartmalar Yunan mitolojisini ve Roma zaferlerini betimler'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'colonnadedStreet',
    builderOpts: { length: 90 },
    rotation: 90,
    passable: true,
    view: { bearing: 250, elev: 25, dist: 190 },
  },
  {
    id: 'stadium',
    name: { en: 'Stadium', tr: 'Stadyum' },
    lat: 37.7124,
    lon: 28.7235,
    category: 'leisure',
    built: 70,
    until: 620,
    period: { en: '1st century AD', tr: 'MS 1. yüzyıl' },
    summary: {
      en: 'One of the best-preserved ancient stadiums in the Mediterranean, 270 m long with curved ends and seating for roughly 30,000 spectators.',
      tr: 'Akdeniz dünyasının en iyi korunmuş antik stadyumlarından biri; 270 m uzunluğunda, iki ucu yuvarlak ve yaklaşık 30.000 seyirci kapasitelidir.',
    },
    facts: {
      en: ['270 m × 60 m footprint', 'Estimated capacity ~30,000 spectators', 'Eastern end later adapted as an arena in Late Antiquity'],
      tr: ['270 m × 60 m boyutlarında', 'Yaklaşık 30.000 seyirci kapasiteli', 'Geç Antik dönemde doğu ucu arenaya dönüştürüldü'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'massing',
    builderOpts: { width: 260, depth: 56, height: 10, material: 'marble', roof: false },
    rotation: 86,
    view: { bearing: 215, elev: 30, dist: 380 },
  },
  {
    id: 'theatre',
    name: { en: 'Theatre', tr: 'Tiyatro' },
    lat: 37.7072,
    lon: 28.7242,
    category: 'leisure',
    built: -27,
    until: 620,
    period: { en: 'Late 1st c. BC – 2nd c. AD', tr: 'MÖ 1. yy sonu – MS 2. yy' },
    summary: {
      en: 'Built against the eastern slope of the prehistoric acropolis mound, funded by Gaius Julius Zoilos; its stage wall carries the famous Archive Wall of imperial letters.',
      tr: 'Prehistorik akropol höyüğünün doğu yamacına yaslanan tiyatro, Gaius Julius Zoilos tarafından yaptırılmıştır; sahne duvarı imparator mektuplarının yer aldığı ünlü Arşiv Duvarı’nı taşır.',
    },
    facts: {
      en: ['Seated ~7,000 spectators', 'Archive Wall preserves Roman decrees granting tax immunity'],
      tr: ['Yaklaşık 7.000 seyirci kapasiteli', 'Arşiv Duvarı kente vergi muafiyeti tanıyan Roma fermanlarını korur'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'theatre',
    builderOpts: { outerRadius: 38, innerRadius: 10, stageWidth: 46, stageDepth: 10, stageHeight: 15 },
    rotation: 95,
    view: { bearing: 115, elev: 28, dist: 190 },
  },
  {
    id: 'south-agora',
    name: { en: 'South Agora & Pool', tr: 'Güney Agora ve Havuz' },
    lat: 37.7082,
    lon: 28.7233,
    category: 'civic',
    built: 40,
    until: 620,
    period: { en: '1st–2nd century AD', tr: 'MS 1–2. yüzyıl' },
    summary: {
      en: 'Monumental urban park (Portico of Tiberius) framed by Ionic colonnades around a 170 m reflecting pool shaded by palm and plane trees.',
      tr: 'Tiberius Portiği olarak da bilinen, 170 m uzunluğundaki süs havuzunu çevreleyen İon sütunlu anıtsal kent parkı.',
    },
    facts: {
      en: ['170 m × 30 m central marble water basin', 'Connected directly to the Baths of Hadrian on the west'],
      tr: ['170 m × 30 m merkezî mermer su havuzu', 'Batıda Hadrianus Hamamları’na doğrudan bağlanır'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'agora',
    builderOpts: { width: 170, depth: 70 },
    rotation: 88,
    view: { bearing: 200, elev: 32, dist: 280 },
  },
  {
    id: 'bouleuterion',
    name: { en: 'Bouleuterion (Odeion)', tr: 'Bouleuterion (Odeion)' },
    lat: 37.7091,
    lon: 28.7234,
    category: 'civic',
    built: 150,
    until: 620,
    period: { en: '2nd century AD', tr: 'MS 2. yüzyıl' },
    summary: {
      en: 'Roofed marble council house and recital hall north of the North Agora, seating around 1,700 citizens for civic assemblies and performances.',
      tr: 'Kuzey Agora’nın kuzeyinde yer alan, yaklaşık 1.700 kişi kapasiteli üstü kapalı mermer meclis ve konser yapısı.',
    },
    facts: {
      en: ['Nine marble seating tiers preserved', 'Orchestra paved in polychrome opus sectile marble'],
      tr: ['Dokuz sıra mermer oturma basamağı korunmuştur', 'Orkestra çok renkli opus sectile mermerle döşelidir'],
    },
    images: [],
    sources: [UNESCO, OXFORD],
    builder: 'theatre',
    builderOpts: { outerRadius: 23, innerRadius: 7, stageWidth: 32, stageDepth: 8, stageHeight: 11 },
    rotation: 0,
    view: { bearing: 205, elev: 32, dist: 140 },
  },
]

/**
 * Playable personas for Aphrodisias opt-in Walk mode (HIER-002). Names and roles are invented
 * personas grounded in attested Aphrodisian epigraphic types (sculptors of the marble school,
 * civic benefactresses, and late antique philosophers).
 */
const characters: Character[] = [
  {
    id: 'zenas',
    name: 'Zenas',
    gender: 'm',
    era: 'roman',
    year: 200,
    role: { en: 'Master Marble Sculptor', tr: 'Baş Mermer Heykeltıraşı' },
    bio: {
      en: 'Carves portraits and architectural reliefs from the nearby Babadağ marble quarries for patrons across the empire.',
      tr: 'Yakındaki Babadağ mermer ocaklarından gelen bloklarla imparatorluk genelindeki hamiler için portre ve kabartmalar yontar.',
    },
    backstory: {
      en: 'Trained in the famed sculptor workshops behind the Bouleuterion, Zenas oversees commissions shipped from Aphrodisias to Rome and Italy. At sunrise he walks the north–south avenue past the newly raised Tetrapylon to inspect marble deliveries.',
      tr: 'Bouleuterion’un ardındaki ünlü heykeltıraş atölyelerinde yetişen Zenas, Afrodisias’tan Roma ve İtalya’ya gönderilen siparişleri yönetir. Gün doğumunda yeni dikilen Tetrapylon’un önünden geçerek mermer teslimatlarını denetler.',
    },
    goal: {
      en: 'Walk through the Tetrapylon to the Temple of Aphrodite, then inspect the relief porticoes of the Sebasteion.',
      tr: 'Tetrapylon’dan geçip Afrodit Tapınağı’na ulaş, ardından Sebasteion’un kabartmalı portiklerini incele.',
    },
    voice: { pitch: 0.94, rate: 0.96 },
    greeting: {
      text: 'Khaire — our marble speaks long after we are gone.',
      gloss: { en: 'Greetings — our marble speaks long after we are gone.', tr: 'Selam — mermerimiz bizden çok sonra bile konuşur.' },
    },
    reflections: {
      tetrapylon: {
        en: 'Sixteen spiral-fluted and carved columns frame the turn into Aphrodite’s sanctuary — every capital cut by our local workshops.',
        tr: 'On altı sütun Afrodit kutsal alanına dönüşü çerçeveler — her bir başlık yerel atölyelerimizde yontuldu.',
      },
      'temple-of-aphrodite': {
        en: 'The goddess of Aphrodisias brought our city tax immunity from Rome and patrons from every province.',
        tr: 'Afrodisias tanrıçası kentimize Roma’dan vergi muafiyeti ve her eyaletten hamiler kazandırdı.',
      },
      sebasteion: {
        en: 'Nearly two hundred relief panels line this court — Greek myth above, Roman imperial victories below.',
        tr: 'Yaklaşık iki yüz kabartma pano bu avluyu sarar — üstte Yunan mitleri, altta Roma zaferleri.',
      },
    },
    portrait: '',
    colors: { body: '#d8cfc0', accent: '#8e5a3b' },
    spawn: { lat: 37.7102, lon: 28.7251, heading: 180 },
  },
  {
    id: 'tata',
    name: 'Tata',
    gender: 'f',
    era: 'roman',
    year: 200,
    role: { en: 'Civic Benefactress', tr: 'Kent Hamisi ve Rahibe' },
    bio: {
      en: 'Funds public banquets and festivals in the South Agora, continuing a long Carian tradition of female civic patronage.',
      tr: 'Güney Agora’da halka açık şölenler ve şenlikler düzenleyerek Karya’nın kadın kent hamiliği geleneğini sürdürür.',
    },
    backstory: {
      en: 'Bearing an ancestral Carian name honoured in civic decrees, Tata sponsors athletic prizes at the Stadium and shaded porticoes around the South Agora pool where citizens gather at dusk.',
      tr: 'Kent kararnamelerinde onurlandırılan köklü bir Karya adını taşıyan Tata, Stadyum’daki yarışma ödüllerini ve yurttaşların akşamları buluştuğu Güney Agora havuzu çevresindeki portikleri destekler.',
    },
    goal: {
      en: 'Stroll beside the South Agora reflecting pool and walk south to the Theatre’s Archive Wall.',
      tr: 'Güney Agora süs havuzu boyunca yürü ve güneydeki Tiyatro’nun Arşiv Duvarı’na uğra.',
    },
    voice: { pitch: 1.05, rate: 0.95 },
    greeting: {
      text: 'Khaire, xene — may the shade of the South Agora welcome you.',
      gloss: { en: 'Greetings, stranger — may the shade of the South Agora welcome you.', tr: 'Selam yabancı — Güney Agora’nın gölgesi sizi ağırlasın.' },
    },
    reflections: {
      'south-agora': {
        en: 'A hundred and seventy metres of still water and plane trees — our civic park in the heart of Caria.',
        tr: 'Yüz yetmiş metrelik durgun su ve çınarlar — Karya’nın kalbindeki kent parkımız.',
      },
      theatre: {
        en: 'Read the Archive Wall by the stage: Roman emperors wrote directly to Aphrodisias confirming our freedom.',
        tr: 'Sahne yanındaki Arşiv Duvarı’nı okuyun: Roma imparatorları özgürlüğümüzü onaylayarak doğrudan Afrodisias’a yazdı.',
      },
    },
    portrait: '',
    colors: { body: '#c87d63', accent: '#d2b48c' },
    spawn: { lat: 37.7085, lon: 28.7248, heading: 270 },
  },
  {
    id: 'asklepiodotos',
    name: 'Asklepiodotos',
    gender: 'm',
    era: 'byzantine',
    year: 500,
    role: { en: 'Late Antique Scholar', tr: 'Geç Antik Dönem Filozofu' },
    bio: {
      en: 'Teaches philosophy in the houses near the Bouleuterion as the old temple becomes a grand Christian basilica.',
      tr: 'Eski tapınak büyük bir Hristiyan bazilikasına dönüşürken Bouleuterion yakınındaki konaklarda felsefe dersleri verir.',
    },
    backstory: {
      en: 'In AD 500 Aphrodisias remains a renowned seat of learning even as the empire transforms. Asklepiodotos walks between the Bouleuterion and the newly rebuilt cathedral basilica, debating with students beneath the marble colonnades.',
      tr: 'MS 500’de imparatorluk dönüşürken Afrodisias hâlâ ünlü bir bilim merkezidir. Asklepiodotos, Bouleuterion ile yeni kurulan katedral bazilikası arasında yürüyerek mermer portiklerin altında öğrencileriyle tartışır.',
    },
    goal: {
      en: 'Walk from the Bouleuterion to the converted cathedral basilica and view the northern Stadium.',
      tr: 'Bouleuterion’dan dönüştürülen katedral bazilikasına yürü ve kuzeydeki Stadyum’a bak.',
    },
    voice: { pitch: 0.88, rate: 0.92 },
    greeting: {
      text: 'Eirene soi — wisdom endures even as empires change their temples.',
      gloss: { en: 'Peace to you — wisdom endures even as empires change their temples.', tr: 'Esenlik olsun — imparatorluklar tapınaklarını değiştirse de bilgelik sürer.' },
    },
    reflections: {
      bouleuterion: {
        en: 'Our council house still echoes with rhetoric and music on its nine marble tiers.',
        tr: 'Meclis yapımız dokuz mermer oturma sırasında hâlâ hitabet ve müzikle yankılanır.',
      },
      stadium: {
        en: 'Thirty thousand once cheered footraces here; now the eastern end serves as a compact arena.',
        tr: 'Bir zamanlar otuz bin kişi burada koşuları izlerdi; şimdi doğu ucu küçük bir arena olarak kullanılıyor.',
      },
    },
    portrait: '',
    colors: { body: '#5a6875', accent: '#b79b68' },
    spawn: { lat: 37.7094, lon: 28.7249, heading: 250 },
  },
]

export const aphrodisiasPack: CityPack = {
  id: 'aphrodisias',
  name: { en: 'Aphrodisias', tr: 'Afrodisias' },
  subtitle: {
    en: 'The Marble City of Sculptors in Caria',
    tr: 'Karya’nın Mermer ve Heykeltıraşlar Kenti',
  },
  tagline: {
    en: 'Caria · Hellenistic city & Roman sculptural centre · UNESCO World Heritage since 2017',
    tr: 'Karya · Helenistik kent ve Roma heykelcilik merkezi · 2017’den beri UNESCO Dünya Mirası',
  },
  loadingText: {
    en: 'Carving the marble city…',
    tr: 'Mermer kent yükseliyor…',
  },
  planNote: {
    en: 'Schematic archaeological plan based on published NYU/Oxford excavations and satellite imagery.',
    tr: 'Yayımlanmış NYU/Oxford kazı planları ve uydu görüntülerinden çizilmiş şematik arkeolojik plan.',
  },
  languages: ['en', 'tr'],
  assetBase: '/cities/aphrodisias',
  center: [37.7091, 28.7240],
  bbox: { s: 37.6980, n: 37.7200, w: 28.7120, e: 28.7360 },
  geoidOffsetM: 35.5,
  defaultCamera: {
    explore: { bearing: 215, elev: 32, dist: 1100 },
    planHeight: 1600,
    maxDistance: 2800,
  },
  defaultYear: 200,
  yearRange: [-100, 700],
  // Core priority modes + opt-in Walk mode enabled in HIER-002.
  capabilities: { walk: true, ar: false, print: true },
  eras: [
    { id: 'hellenistic', from: -100, to: -30, color: '#8a6f4e', label: { en: 'Late Hellenistic', tr: 'Geç Helenistik' } },
    { id: 'roman', from: -30, to: 330, color: '#b5653f', label: { en: 'Roman Imperial', tr: 'Roma İmparatorluk' } },
    { id: 'byzantine', from: 330, to: 700, color: '#6c7f8f', label: { en: 'Late Antique / Byzantine', tr: 'Geç Antik / Bizans' } },
  ],
  timeline: [
    { year: -100, label: { en: 'Hellenistic city planned on a regular marble grid', tr: 'Helenistik kent düzenli mermer ızgara üzerine planlanır' } },
    { year: -39, label: { en: 'Roman Senate grants Aphrodisias freedom and tax immunity', tr: 'Roma Senatosu Afrodisias’a özgürlük ve vergi muafiyeti tanır' } },
    { year: -27, label: { en: 'Temple of Aphrodite and Theatre begun under Gaius Julius Zoilos', tr: 'Gaius Julius Zoilos döneminde Afrodit Tapınağı ve Tiyatro başlatılır' } },
    { year: 40, label: { en: 'Sebasteion and South Agora (Portico of Tiberius) constructed', tr: 'Sebasteion ve Güney Agora (Tiberius Portiği) inşa edilir' } },
    { year: 70, label: { en: 'Monumental 270 m Stadium completed at the north edge of the city', tr: 'Kentin kuzey ucunda 270 m’lik anıtsal Stadyum tamamlanır' } },
    { year: 150, label: { en: 'Bouleuterion and Baths of Hadrian flourish; sculpture school peaks', tr: 'Bouleuterion ve Hadrianus Hamamları; heykelcilik okulu zirvededir' } },
    { year: 200, label: { en: 'Tetrapylon erected at the entrance to the sanctuary of Aphrodite', tr: 'Afrodit kutsal alanının girişine Tetrapylon dikilir' } },
    { year: 350, label: { en: 'City walls built using spolia from earlier tombs and monuments', tr: 'Önceki mezar ve anıtlardan devşirme taşlarla kent surları örülür' } },
    { year: 500, label: { en: 'Temple of Aphrodite converted into a Christian cathedral basilica', tr: 'Afrodit Tapınağı Hristiyan katedral bazilikasına dönüştürülür' } },
    { year: 620, label: { en: '7th-century earthquake damages civic centre; town shrinks to Stauropolis', tr: '7. yüzyıl depremi kent merkezine zarar verir; yerleşim Stauropolis olarak küçülür' } },
  ],
  modernTimeline: [
    { year: 1961, label: { en: 'Kenan Erim begins systematic NYU excavations at Aphrodisias', tr: 'Kenan Erim Afrodisias’ta sistematik NYU kazılarını başlatır' } },
    { year: 1990, label: { en: 'Anastylosis of the Tetrapylon completed', tr: 'Tetrapylon’un ayağa kaldırılması tamamlanır' } },
    { year: 2017, label: { en: 'Inscribed as a UNESCO World Heritage Site', tr: 'UNESCO Dünya Mirası Listesi’ne alınır' } },
  ],
  landmarks,
  plan: {
    wallsBuilt: 350,
    wallsUntil: 700,
    walls: [
      [[37.7130, 28.7210], [37.7132, 28.7262], [37.7095, 28.7270], [37.7062, 28.7258], [37.7060, 28.7212], [37.7096, 28.7204], [37.7130, 28.7210]],
    ],
    streets: [
      { line: [[37.7122, 28.7250], [37.7097, 28.7252], [37.7074, 28.7250]], main: true, built: -30 },
      { line: [[37.7091, 28.7212], [37.7091, 28.7252]], built: 20 },
    ],
    zones: [
      { id: 'sanctuary', kind: 'sacred', label: { en: 'Sanctuary of Aphrodite', tr: 'Afrodit Kutsal Alanı' }, poly: [[37.7102, 28.7229], [37.7102, 28.7244], [37.7093, 28.7244], [37.7093, 28.7229]] },
      { id: 'south-agora-zone', kind: 'civic', label: { en: 'South Agora', tr: 'Güney Agora' }, poly: [[37.7086, 28.7224], [37.7086, 28.7242], [37.7078, 28.7242], [37.7078, 28.7224]] },
    ],
  },
  planView: {
    s: 37.7055,
    n: 37.7138,
    w: 28.7198,
    e: 28.7278,
    underlay: '/terrain/sat_2k.jpg',
    imgBox: { s: 37.6980, n: 37.7200, w: 28.7120, e: 28.7360 },
  },
  ruins: [],
  ruinLabels: [],
  tour: [
    {
      id: 'welcome',
      title: { en: 'The Marble City', tr: 'Mermer Kent' },
      at: [37.7091, 28.7240],
      view: { bearing: 215, elev: 30, dist: 1100 },
      flight: 3.5,
      spin: 0.3,
      text: {
        en: 'Welcome to Aphrodisias in ancient Caria. Set beside rich marble quarries, the city became famous across the Roman Empire for its sanctuary of Aphrodite and its master sculptors.',
        tr: 'Antik Karya’daki Afrodisias’a hoş geldiniz. Zengin mermer ocaklarının yanında kurulan kent, Afrodit kutsal alanı ve usta heykeltıraşlarıyla Roma İmparatorluğu boyunca ün kazandı.',
      },
    },
    {
      id: 'tetrapylon',
      title: { en: 'Through the Tetrapylon', tr: 'Tetrapylon’dan Geçiş' },
      landmark: 'tetrapylon',
      view: { bearing: 225, elev: 22, dist: 120 },
      text: {
        en: 'The sixteen-columned Tetrapylon framed the ceremonial turn from the main north–south avenue toward the Temple of Aphrodite.',
        tr: 'On altı sütunlu Tetrapylon, ana kuzey–güney caddesinden Afrodit Tapınağı’na yönelen tören geçişini çerçevelerdi.',
      },
    },
    {
      id: 'temple',
      title: { en: 'Sanctuary of Aphrodite', tr: 'Afrodit Kutsal Alanı' },
      landmark: 'temple-of-aphrodite',
      view: { bearing: 210, elev: 26, dist: 165 },
      text: {
        en: 'At the heart of the city stood the marble Temple of Aphrodite, later transformed into a vast Christian basilica whose columns still rise above the plateau.',
        tr: 'Kentin kalbinde yükselen mermer Afrodit Tapınağı, geç antik dönemde dev bir Hristiyan bazilikasına dönüştürüldü ve sütunları bugün hâlâ ayaktadır.',
      },
    },
    {
      id: 'sebasteion',
      title: { en: 'The Sebasteion', tr: 'Sebasteion' },
      landmark: 'sebasteion',
      view: { bearing: 250, elev: 24, dist: 190 },
      text: {
        en: 'Two three-storey marble porticoes lined this 90-metre processional way, carrying nearly two hundred relief panels celebrating Aphrodite and the Julio-Claudian emperors.',
        tr: '90 metrelik bu tören yolunu çevreleyen üç katlı iki mermer portik, Afrodit’i ve Julio-Claudian imparatorlarını yücelten yaklaşık iki yüz kabartma panoyu taşırdı.',
      },
    },
    {
      id: 'stadium',
      title: { en: 'The Great Stadium', tr: 'Büyük Stadyum' },
      landmark: 'stadium',
      view: { bearing: 215, elev: 30, dist: 380 },
      text: {
        en: 'At the northern edge of the city lies one of antiquity’s best-preserved stadiums — 270 metres long, built for athletic festivals and up to thirty thousand spectators.',
        tr: 'Kentin kuzey ucunda antik çağın en iyi korunmuş stadyumlarından biri uzanır — 270 metre uzunluğunda, otuz bine yakın seyirci kapasiteli.',
      },
    },
  ],
  viewpoints: [
    { id: 'overview', label: { en: 'City overview', tr: 'Kentin geneli' }, at: [37.7091, 28.7240], bearing: 215, elev: 32, dist: 1100 },
    { id: 'stadium', label: { en: 'Stadium', tr: 'Stadyum' }, at: [37.7124, 28.7235], bearing: 215, elev: 28, dist: 380 },
    { id: 'sanctuary', label: { en: 'Temple & Tetrapylon', tr: 'Tapınak ve Tetrapylon' }, at: [37.7097, 28.7243], bearing: 220, elev: 26, dist: 240 },
  ],
  credits: [
    'Elevation: AWS Terrain Tiles (Mapzen/SRTM); Imagery: Esri World Imagery',
    'Historical sources: UNESCO World Heritage List (1519); NYU / Oxford Aphrodisias Excavations',
  ],
  waterPreset: 'none',
  grid: {
    axisFrom: [37.7122, 28.7250],
    axisTo: [37.7072, 28.7250],
    pitchU: 44,
    pitchV: 36,
    stenoposW: 4,
    plateiaW: 12,
    mainHalf: 11,
    blocksEast: 2,
    blocksWest: 4,
    paving: '#d9d2c5',
    built: -30,
    until: 650,
    region: [
      [37.7130, 28.7210],
      [37.7132, 28.7262],
      [37.7095, 28.7270],
      [37.7062, 28.7258],
      [37.7060, 28.7212],
      [37.7096, 28.7204],
    ],
    note: {
      en: 'Schematic north–south avenue and orthogonal marble street grid derived from NYU/Oxford excavation plans.',
      tr: 'NYU/Oxford kazı planlarından türetilmiş şematik kuzey–güney caddesi ve dik açılı mermer sokak ızgarası.',
    },
  },
  characters,
  eraLabels: {
    roman: { en: 'Roman Imperial', tr: 'Roma İmparatorluk', years: { en: 'c. AD 200', tr: 'MS y. 200' } },
    byzantine: { en: 'Late Antique', tr: 'Geç Antik', years: { en: 'c. AD 500', tr: 'MS y. 500' } },
  },
  print: {
    glossary: [
      { term: 'Tetrapylon', en: 'Four-way ceremonial gateway of four column groups.', tr: 'Dört sütun grubundan oluşan dört yönlü tören kapısı.' },
      { term: 'Sebasteion', en: 'Sanctuary dedicated to the Roman imperial cult (Sebastos = Augustus).', tr: 'Roma imparatorluk kültüne adanmış kutsal alan.' },
      { term: 'Bouleuterion', en: 'Roofed council house where the city assembly met.', tr: 'Kent meclisinin toplandığı üstü kapalı yapı.' },
    ],
    numbers: [
      { v: '7', en: 'major monuments mapped in Pack #2', tr: 'ana anıt Paket #2’de haritalandı' },
      { v: '270 m', en: 'length of the ancient stadium (~30,000 seats)', tr: 'antik stadyum uzunluğu (~30.000 seyirci)' },
      { v: '2017', en: 'UNESCO World Heritage inscription', tr: 'UNESCO Dünya Mirası tescili' },
    ],
    heroLandmarks: ['temple-of-aphrodite', 'tetrapylon', 'sebasteion', 'stadium', 'theatre', 'south-agora'],
  },
}

export default aphrodisiasPack
