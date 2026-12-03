import type { CityPack } from '../types'
import type { Landmark } from '../../content/types'
import type { TourStep } from '../../content/tour'
import type { Character } from '../../content/characters'
import { RUINS, RUIN_LABELS } from './ruins'
import { IMAGES } from './images'
import { audioIf } from './audio'

const UNESCO = { title: 'UNESCO World Heritage List — Aphrodisias (1519)', url: 'https://whc.unesco.org/en/list/1519/' }
const OXFORD = { title: 'Aphrodisias Excavations (New York University / Oxford)', url: 'https://aphrodisias.classics.ox.ac.uk/' }

const landmarks: Landmark[] = [
  {
    id: 'temple-of-aphrodite',
    name: { en: 'Temple of Aphrodite', tr: 'Afrodit Tapınağı' },
    nameToday: { en: 'Temple-Basilica of Aphrodite', tr: 'Afrodit Tapınağı-Bazilikası' },
    lat: 37.70983,
    lon: 28.72341,
    category: 'sacred',
    built: -30,
    until: 1200,
    period: { en: '1st c. BC – Byzantine basilica (c. AD 500)', tr: 'MÖ 1. yy – Bizans bazilikası (MS 500 dol.)' },
    summary: {
      en: 'Ionic octastyle marble temple of Aphrodite of Aphrodisias, later converted into a massive Christian cathedral basilica by dismantling its cella walls and shifting its outer peristyle columns outward.',
      tr: 'Afrodisias Afroditi’ne adanmış İon düzeninde sekiz sütunlu mermer tapınak; geç antik dönemde cella duvarları sökülüp dış sütun dizisi kaydırılarak büyük bir katedral bazilikasına dönüştürülmüştür.',
    },
    facts: {
      en: ['8 × 13 Ionic marble columns', '14 columns still stand today', 'Converted into a cathedral basilica around AD 500', 'Cult statue of Aphrodite of Aphrodisias was renowned across the Roman world'],
      tr: ['8 × 13 İon düzeni mermer sütun', '14 sütunu bugün hâlâ ayaktadır', 'MS 500 civarında katedral bazilikasına dönüştürüldü', 'Afrodisias Afroditi kült heykeli tüm Roma dünyasında ünlüydü'],
    },
    didYouKnow: {
      en: 'Instead of demolishing the pagan temple, Byzantine builders ingeniously reused its marble columns as the nave colonnades of the new Christian cathedral.',
      tr: 'Bizanslı ustalar pagan tapınağını yıkmak yerine mermer sütunlarını söküp yeni Hristiyan katedralinin nef sütun dizisi olarak yeniden kullandılar.',
    },
    disputed: {
      en: 'Scholars still refine the exact decade of the temple-to-church conversion between the late 5th and early 6th century AD.',
      tr: 'Tapınağın kiliseye dönüştürüldüğü kesin on yıl (MS 5. yy sonu ile 6. yy başı arası) araştırmacılarca hâlâ tartışılmaktadır.',
    },
    images: IMAGES['temple-of-aphrodite'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'temple',
    builderOpts: { width: 22, length: 36, columnHeight: 9.5, frontColumns: 8 },
    rotation: 100,
    view: { bearing: 125, elev: 26, dist: 150 },
  },
  {
    id: 'tetrapylon',
    name: { en: 'Tetrapylon', tr: 'Tetrapylon' },
    lat: 37.71005,
    lon: 28.72513,
    category: 'gate',
    built: 200,
    until: 650,
    period: { en: 'Severan (c. AD 200)', tr: 'Severuslar dönemi (MS 200 dol.)' },
    summary: {
      en: 'Monumental sixteen-columned ceremonial gateway marking the approach from the main north–south avenue into the sanctuary of Aphrodite, famed for its spiral-fluted columns and broken Syrian pediment.',
      tr: 'Ana kuzey–güney caddesinden Afrodit kutsal alanına girişi belirleyen on altı sütunlu anıtsal tören kapısı; burmalı yivli sütunları ve kırık Suriye alınlığıyla ünlüdür.',
    },
    facts: {
      en: ['Four groups of four Corinthian columns', 'Re-erected (anastylosis) in 1983–1990 using ~85% original blocks', 'Oriented slightly off-axis to align the street grid with the sanctuary'],
      tr: ['Dörtlü gruplar hâlinde 16 Korint sütunu', '1983–1990 arasında %85 özgün taşla ayağa kaldırıldı', 'Sokak ızgarasını kutsal alan eksenine bağlamak için hafif açılı yerleştirilmiştir'],
    },
    didYouKnow: {
      en: 'The Tetrapylon had no doors — it was a purely ceremonial marble threshold designed to frame processions turning off the main street toward Aphrodite’s temple.',
      tr: 'Tetrapylon’un kapı kanatları yoktu; ana caddeden Afrodit Tapınağı’na dönen tören alaylarını çerçeveleyen anıtsal bir geçitti.',
    },
    images: IMAGES['tetrapylon'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'tetrapylon',
    builderOpts: { span: 12.5, columnHeight: 7.4 },
    model: { glb: '/models/tetrapylon.glb', usdz: '/models/tetrapylon.usdz', credit: 'Illustrative procedural 3D reconstruction of the Tetrapylon, generated for this project (not a survey model)' },
    rotation: 95,
    passable: true,
    view: { bearing: 70, elev: 18, dist: 60 },
  },
  {
    id: 'sebasteion',
    name: { en: 'Sebasteion', tr: 'Sebasteion' },
    lat: 37.7086,
    lon: 28.72594,
    category: 'sacred',
    built: 20,
    until: 620,
    period: { en: 'Julio-Claudian (AD 20–60)', tr: 'Julio-Claudian dönemi (MS 20–60)' },
    summary: {
      en: 'Processional sanctuary dedicated to Aphrodite and the Julio-Claudian emperors, flanked by two three-storey marble porticoes decorated with ~200 sculpted relief panels funded by two prominent local families.',
      tr: 'Afrodit ve Julio-Claudian imparatorlarına adanmış tören yolu; iki yanında önde gelen iki yerel ailenin finanse ettiği yaklaşık 200 kabartma panoyla bezeli üç katlı mermer portikler yer alır.',
    },
    facts: {
      en: ['90 m long, 14 m wide paved processional court', 'Reliefs depict Greek myths, personified peoples of the empire, and Roman victories', 'Most surviving reliefs are displayed in the Sevgi Gönül Hall at Aphrodisias Museum'],
      tr: ['90 m uzunluğunda, 14 m genişliğinde tören avlusu', 'Kabartmalar Yunan mitolojisini, imparatorluk halklarını ve Roma zaferlerini betimler', 'Korunan kabartmaların çoğu Afrodisias Müzesi Sevgi Gönül Salonu’nda sergilenir'],
    },
    didYouKnow: {
      en: 'The reliefs famously depict Emperor Claudius subduing Britannia and Nero subduing Armenia — rare surviving provincial visual propaganda of the early Roman Empire.',
      tr: 'Kabartmalarda İmparator Claudius’un Britannia’yı ve Nero’nun Armenia’yı alt edişi betimlenir; erken Roma İmparatorluğu’ndan günümüze ulaşan ender eyalet propaganda sahneleridir.',
    },
    images: IMAGES['sebasteion'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'sebasteion',
    builderOpts: { length: 76, wayWidth: 14, storeyHeight: 4, porticoDepth: 5, back: 5 },
    rotation: 83,
    passable: true,
    view: { bearing: 290, elev: 24, dist: 150 },
  },
  {
    id: 'stadium',
    name: { en: 'Stadium', tr: 'Stadyum' },
    lat: 37.71265,
    lon: 28.72208,
    category: 'leisure',
    built: 70,
    until: 620,
    period: { en: '1st century AD', tr: 'MS 1. yüzyıl' },
    summary: {
      en: 'One of the best-preserved ancient stadiums in the Mediterranean, 270 m long with curved double-sphendone ends and thirty marble seating tiers accommodating roughly 30,000 spectators.',
      tr: 'Akdeniz dünyasının en iyi korunmuş antik stadyumlarından biri; 270 m uzunluğunda, iki ucu yuvarlak (çift sphendone) ve yaklaşık 30.000 seyirci kapasiteli otuz sıra mermer basamağa sahiptir.',
    },
    facts: {
      en: ['270 m × 60 m footprint with curved ends', 'Estimated capacity ~30,000 spectators', 'Inscribed seat reservations name local guilds, tribes, and blue/green factions', 'Eastern end later walled off as a compact arena in Late Antiquity'],
      tr: ['İki ucu yuvarlak 270 m × 60 m boyutlarında', 'Yaklaşık 30.000 seyirci kapasiteli', 'Basamaklardaki yazıtlar yerel loncalara ve taraftar gruplarına ayrılmış yerleri gösterir', 'Geç Antik dönemde doğu ucu duvarla çevrilerek arenaya dönüştürüldü'],
    },
    didYouKnow: {
      en: 'Its 30,000 seats held roughly twice the entire population of Aphrodisias, drawing spectators from across Caria and Phrygia for major athletic festivals.',
      tr: '30.000 kişilik kapasitesi Afrodisias’ın kendi nüfusunun yaklaşık iki katıydı; büyük atletizm şenliklerinde Karya ve Frigya’dan izleyiciler gelirdi.',
    },
    images: IMAGES['stadium'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'stadium',
    builderOpts: { length: 270, width: 60, height: 9, tiers: 30, trackWidth: 31 },
    rotation: 359,
    view: { bearing: 20, elev: 28, dist: 330 },
  },
  {
    id: 'theatre',
    name: { en: 'Theatre', tr: 'Tiyatro' },
    lat: 37.707155,
    lon: 28.725226,
    category: 'leisure',
    built: -27,
    until: 620,
    period: { en: 'Late 1st c. BC – 2nd c. AD', tr: 'MÖ 1. yy sonu – MS 2. yy' },
    summary: {
      en: 'Built against the eastern slope of the prehistoric acropolis mound, funded by Gaius Julius Zoilos (freedman of Octavian); its northern stage wall carries the famous Archive Wall of imperial letters.',
      tr: 'Prehistorik akropol höyüğünün doğu yamacına yaslanan tiyatro, Octavianus’un azatlısı Gaius Julius Zoilos tarafından yaptırılmıştır; kuzey sahne duvarı imparator mektuplarının yer aldığı ünlü Arşiv Duvarı’nı taşır.',
    },
    facts: {
      en: ['Seated ~7,000 spectators on 27 marble rows', 'Archive Wall preserves Roman decrees granting freedom and tax immunity', 'Orchestra was deepened in the 2nd c. AD for gladiatorial and wild-beast spectacles'],
      tr: ['27 mermer oturma sırasında yaklaşık 7.000 seyirci kapasiteli', 'Arşiv Duvarı kente özgürlük ve vergi muafiyeti tanıyan Roma fermanlarını korur', 'Orkestra MS 2. yy’da gladyatör ve vahşi hayvan gösterileri için derinleştirildi'],
    },
    didYouKnow: {
      en: 'Carved in the 3rd century AD, the Archive Wall was a monumental stone billboard reminding visiting Roman officials of every tax exemption emperors had granted Aphrodisias.',
      tr: 'MS 3. yüzyılda kazınan Arşiv Duvarı, kente gelen Romalı görevlilere imparatorların Afrodisias’a tanıdığı vergi ayrıcalıklarını hatırlatan anıtsal bir taş panoydu.',
    },
    images: IMAGES['theatre'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'theatre',
    builderOpts: { outerRadius: 35, orchestraRadius: 10, rows: 27, stageWidth: 46, stageDepth: 10, stageHeight: 15 },
    rotation: 79,
    view: { bearing: 79, elev: 30, dist: 170 },
  },
  {
    id: 'south-agora',
    name: { en: 'South Agora & Pool', tr: 'Güney Agora ve Havuz' },
    nameToday: { en: 'Portico of Tiberius', tr: 'Tiberius Portiği' },
    lat: 37.70788,
    lon: 28.72402,
    category: 'civic',
    built: 40,
    until: 620,
    period: { en: '1st–2nd century AD', tr: 'MS 1–2. yüzyıl' },
    summary: {
      en: 'Monumental urban park (Portico of Tiberius) framed by Ionic colonnades and famous sculpted garland-and-head friezes around a 170 m reflecting pool shaded by palm and plane trees.',
      tr: 'Tiberius Portiği olarak da bilinen, 170 m uzunluğundaki süs havuzunu çevreleyen İon sütunlu ve ünlü mask-girland frizli anıtsal kent parkı.',
    },
    facts: {
      en: ['170 m × 30 m central marble water basin', 'Frieze featured over 600 carved marble heads linked by garlands', 'Connected directly to the Baths of Hadrian on the west'],
      tr: ['170 m × 30 m merkezî mermer su havuzu', 'Frizlerinde girlandlarla bağlı 600’den fazla yontulmuş mermer baş yer alırdı', 'Batıda Hadrianus Hamamları’na doğrudan bağlanır'],
    },
    didYouKnow: {
      en: 'Recent NYU/Oxford excavations uncovered root pits showing that ancient palm trees grew right beside the reflecting pool, turning the civic square into a Mediterranean oasis.',
      tr: 'Son NYU/Oxford kazıları süs havuzunun hemen yanında antik palmiye ağaçlarının dikildiğini kanıtlayan kök çukurları ortaya çıkardı.',
    },
    images: IMAGES['south-agora'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'poolAgora',
    builderOpts: { length: 215, width: 69, poolLength: 170, poolWidth: 30, columnHeight: 6, trees: 14 },
    rotation: 5,
    view: { bearing: 20, elev: 30, dist: 250 },
  },
  {
    id: 'bouleuterion',
    name: { en: 'Bouleuterion (Odeion)', tr: 'Bouleuterion (Odeion)' },
    lat: 37.70919,
    lon: 28.723637,
    category: 'civic',
    built: 150,
    until: 620,
    period: { en: '2nd century AD', tr: 'MS 2. yüzyıl' },
    summary: {
      en: 'Roofed marble council house and recital hall north of the North Agora, seating around 1,700 citizens for civic assemblies, rhetoric, and musical competitions.',
      tr: 'Kuzey Agora’nın kuzeyinde yer alan, yaklaşık 1.700 kişi kapasiteli üstü kapalı mermer meclis, hitabet ve konser yapısı.',
    },
    facts: {
      en: ['Nine marble seating tiers preserved', 'Orchestra paved in polychrome opus sectile marble', 'Sculptor’s workshop stood immediately behind the north wall'],
      tr: ['Dokuz sıra mermer oturma basamağı korunmuştur', 'Orkestra çok renkli opus sectile mermerle döşelidir', 'Heykeltıraş atölyesi kuzey duvarının hemen ardında yer alırdı'],
    },
    didYouKnow: {
      en: 'Immediately behind the Bouleuterion excavators uncovered an ancient Sculptor’s Workshop full of unfinished statues, iron chisels, and apprentice practice pieces.',
      tr: 'Bouleuterion’un hemen ardında yarım kalmış heykeller, demir keskiler ve çırak çalışma parçalarıyla dolu bir Heykeltıraş Atölyesi ortaya çıkarıldı.',
    },
    images: IMAGES['bouleuterion'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'theatre',
    builderOpts: { outerRadius: 23, orchestraRadius: 7, rows: 16, stageWidth: 32, stageDepth: 8, stageHeight: 11 },
    rotation: 5,
    view: { bearing: 5, elev: 32, dist: 120 },
  },
  {
    id: 'hadrianic-baths',
    name: { en: 'Baths of Hadrian', tr: 'Hadrianus Hamamları' },
    lat: 37.70792,
    lon: 28.72225,
    category: 'leisure',
    built: 130,
    until: 620,
    period: { en: 'Hadrianic (c. AD 130)', tr: 'Hadrianus dönemi (MS 130 dol.)' },
    summary: {
      en: 'Grand imperial bath-gymnasium complex closing the western end of the South Agora, with vaulted caldarium, tepidarium, frigidarium, and a richly decorated marble forecourt.',
      tr: 'Güney Agora’nın batı ucunu kapatan anıtsal imparatorluk hamam-gymnasion kompleksi; tonozlu caldarium, tepidarium, frigidarium ve zengin bezemeli mermer ön avluya sahiptir.',
    },
    facts: {
      en: ['Massive limestone ashlar vaults originally lined with marble revetment', 'Fed by aqueducts from the nearby Babadağ hills', 'Yielded major portrait and mythological statues now in Istanbul and Aphrodisias museums'],
      tr: ['Özgün hâlinde mermer kaplı devasa kireçtaşı tonozlar', 'Yakındaki Babadağ yamaçlarından gelen su kemerleriyle beslenirdi', 'İstanbul ve Afrodisias müzelerindeki önemli portre ve mitolojik heykeller buradan çıktı'],
    },
    didYouKnow: {
      en: 'Underneath the bathing halls ran vaulted service corridors where slaves stoked furnaces and regulated water pipes completely out of sight of bathers.',
      tr: 'Hamam salonlarının altında, hizmetlilerin fırınları yaktığı ve su borularını yönettiği tonozlu yeraltı servis koridorları uzanırdı.',
    },
    images: IMAGES['hadrianic-baths'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'baths',
    builderOpts: { width: 72, depth: 30, courtDepth: 16, hallHeight: 15 },
    rotation: 95,
    view: { bearing: 70, elev: 28, dist: 185 },
  },
  {
    id: 'north-agora',
    name: { en: 'North Agora', tr: 'Kuzey Agora' },
    lat: 37.7086,
    lon: 28.72366,
    category: 'civic',
    built: -50,
    until: 620,
    period: { en: 'Late 1st c. BC – Roman Imperial', tr: 'MÖ 1. yy sonu – Roma İmparatorluk' },
    summary: {
      en: 'The older civic marketplace of Aphrodisias, framed by Ionic marble stoas linking the Bouleuterion on the north with the South Agora and Portico of Tiberius on the south.',
      tr: 'Afrodisias’ın daha eski kent meydanı; kuzeyde Bouleuterion’u güneyde Güney Agora ve Tiberius Portiği’ne bağlayan İon mermer stoalarla çevrilidir.',
    },
    facts: {
      en: ['Approx. 120 m × 70 m marble-colonnaded square', 'Flanked by civic offices and honorary statue bases', 'Preserves inscriptions of local magistrates and benefactors'],
      tr: ['Yaklaşık 120 m × 70 m mermer sütunlu meydan', 'Kent daireleri ve onur heykeli kaideleriyle çevrilidir', 'Yerel yöneticilerin ve kent hamilerinin yazıtlarını korur'],
    },
    images: IMAGES['north-agora'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'agora',
    builderOpts: { width: 115, length: 62 },
    rotation: 5,
    view: { bearing: 20, elev: 32, dist: 210 },
  },
  {
    id: 'bishops-palace',
    name: { en: 'Bishop’s Palace', tr: 'Piskoposluk Sarayı' },
    lat: 37.70922,
    lon: 28.72297,
    category: 'civic',
    built: 350,
    until: 700,
    period: { en: 'Late Antique (4th–6th century AD)', tr: 'Geç Antik (MS 4–6. yüzyıl)' },
    summary: {
      en: 'Large Late Antique peristyle residence west of the Bouleuterion with a triconch (three-apsed) reception hall, likely the seat of the metropolitan bishop of Caria in Christian Stauropolis.',
      tr: 'Bouleuterion’un batısında yer alan üç apsisli (trikonkhos) kabul salonuna sahip büyük geç antik peristilli konak; Hristiyan Stauropolis döneminde Karya metropolitinin makamı olduğu düşünülür.',
    },
    facts: {
      en: ['Features a monumental triconch banquet hall and marble courtyard', 'Reused earlier Roman architectural marbles in its Late Antique floors', 'Connected closely to the converted cathedral basilica to the northeast'],
      tr: ['Anıtsal üç apsisli ziyafet salonu ve mermer avlu içerir', 'Geç antik döşemelerinde önceki Roma mermerleri devşirme olarak kullanılmıştır', 'Kuzeydoğudaki katedral bazilikasına doğrudan komşudur'],
    },
    images: IMAGES['bishops-palace'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'massing',
    builderOpts: { width: 37, depth: 18, height: 8, material: 'limestone' },
    rotation: 5,
    view: { bearing: 230, elev: 30, dist: 150 },
  },
  {
    id: 'city-walls',
    name: { en: 'Late Antique City Walls', tr: 'Geç Antik Kent Surları' },
    lat: 37.71188,
    lon: 28.72512,
    category: 'gate',
    built: 350,
    until: 700,
    period: { en: 'Mid-4th century AD', tr: 'MS 4. yüzyıl ortası' },
    summary: {
      en: '3.5 km fortification circuit built rapidly around AD 350 using inscribed blocks, reliefs, and sarcophagi salvaged from outlying Roman necropoleis.',
      tr: 'MS 350 civarında kentin çevresindeki Roma nekropollerinden devşirilen yazıtlı bloklar, kabartmalar ve lahitlerle hızla örülmüş 3,5 km’lik kent surları.',
    },
    facts: {
      en: ['3.5 km perimeter enclosing ~85 hectares', 'Incorporates hundreds of reused funerary inscriptions and marble blocks', 'Preserves named gates including the Northeast and West Gates'],
      tr: ['Yaklaşık 85 hektarı çevreleyen 3,5 km’lik sur hattı', 'Yüzlerce devşirme mezar yazıtı ve mermer blok barındırır', 'Kuzeydoğu ve Batı Kapıları dâhil yazıtlı kapıları korur'],
    },
    didYouKnow: {
      en: 'Because builders reused tombstones face-out in the walls, the fortifications inadvertently preserved hundreds of Roman inscriptions that would otherwise have vanished.',
      tr: 'Ustalar mezar taşlarını yazılı yüzleri dışa bakacak şekilde ördüğünden, surlar yüzlerce Roma yazıtını günümüze taşıyan dev bir taş arşive dönüşmüştür.',
    },
    images: IMAGES['city-walls'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'byzantineGate',
    builderOpts: { width: 16, height: 10 },
    rotation: 180,
    passable: true,
    view: { bearing: 350, elev: 24, dist: 150 },
  },
  {
    id: 'museum',
    name: { en: 'Aphrodisias Museum', tr: 'Afrodisias Müzesi' },
    nameToday: { en: 'Aphrodisias Museum & Sevgi Gönül Hall', tr: 'Afrodisias Müzesi ve Sevgi Gönül Salonu' },
    lat: 37.70944,
    lon: 28.72709,
    category: 'civic',
    built: 1979,
    period: { en: 'Modern site museum (opened 1979, expanded 2008)', tr: 'Modern ören yeri müzesi (1979, ek salon 2008)' },
    summary: {
      en: 'On-site archaeological museum housing the world-famous Aphrodisias marble sculpture collection, including the cult statue of Aphrodite, Roman imperial portraits, and the Sebasteion reliefs.',
      tr: 'Afrodit kült heykeli, Roma imparatorluk portreleri ve Sebasteion kabartmaları dâhil dünyaca ünlü Afrodisias mermer heykel koleksiyonuna ev sahipliği yapan ören yeri müzesi.',
    },
    facts: {
      en: ['Displays ~80 original marble relief panels from the Sebasteion', 'Houses the monumental cult statue of Aphrodite of Aphrodisias', 'Adjacent to the tomb of lead excavator Prof. Kenan Erim (1929–1990)'],
      tr: ['Sebasteion’dan yaklaşık 80 özgün mermer kabartma panoyu sergiler', 'Anıtsal Afrodisias Afroditi kült heykeline ev sahipliği yapar', 'Baş kazıcı Prof. Kenan Erim’in (1929–1990) mezarına komşudur'],
    },
    images: IMAGES['museum'] ?? [],
    sources: [UNESCO, OXFORD],
    builder: 'massing',
    builderOpts: { width: 50, depth: 30, height: 6.5, material: 'plaster' },
    rotation: 3,
    view: { bearing: 240, elev: 28, dist: 145 },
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
    portrait: '/characters/zenas.jpg',
    colors: { body: '#d8cfc0', accent: '#8e5a3b' },
    spawn: { lat: 37.7103, lon: 28.72528, heading: 180 },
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
      'hadrianic-baths': {
        en: 'Fresh mountain water from Babadağ fills these vaulted marble halls from dawn to dusk.',
        tr: 'Babadağ’dan gelen taze dağ suları şafaktan akşama dek bu tonozlu mermer salonları doldurur.',
      },
      theatre: {
        en: 'Read the Archive Wall by the stage: Roman emperors wrote directly to Aphrodisias confirming our freedom.',
        tr: 'Sahne yanındaki Arşiv Duvarı’nı okuyun: Roma imparatorları özgürlüğümüzü onaylayarak doğrudan Afrodisias’a yazdı.',
      },
    },
    portrait: '/characters/tata.jpg',
    colors: { body: '#c87d63', accent: '#d2b48c' },
    spawn: { lat: 37.70866, lon: 28.72535, heading: 90 },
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
      'bishops-palace': {
        en: 'Beneath the three-apsed hall, civic and church leaders now shape the fate of Caria.',
        tr: 'Üç apsisli salonun altında artık hem kent ileri gelenleri hem de kilise önderleri Karya’nın kaderini belirler.',
      },
      stadium: {
        en: 'Thirty thousand once cheered footraces here; now the eastern end serves as a compact arena.',
        tr: 'Bir zamanlar otuz bin kişi burada koşuları izlerdi; şimdi doğu ucu küçük bir arena olarak kullanılıyor.',
      },
    },
    portrait: '/characters/asklepiodotos.jpg',
    colors: { body: '#5a6875', accent: '#b79b68' },
    spawn: { lat: 37.7094, lon: 28.72536, heading: 180 },
  },
]

/** Interpretive AI period paintings (public/cities/aphrodisias/art/, labelled as AI illustrations in LandmarkPanel). */
const PAINTINGS: Record<string, string[]> = {
  'temple-of-aphrodite': ['/art/sanctuary-hellenistic.jpg'],
  tetrapylon: ['/art/tetrapylon-festival.jpg', '/art/plateia-roman.jpg'],
  bouleuterion: ['/art/sculptor-workshop.jpg'],
  'bishops-palace': ['/art/pilgrims-byzantine.jpg'],
}

/** EN/TR narration clip for a landmark id or `tour-<stop id>`; undefined until the clip exists (see ./audio). */
const narration = (key: string) => ({ en: audioIf(`/audio/en/${key}.mp3`), tr: audioIf(`/audio/tr/${key}.mp3`) })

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
  capabilities: { walk: true, ar: true, print: true },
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
    { year: 130, label: { en: 'Baths of Hadrian completed on the western flank of the South Agora', tr: 'Güney Agora’nın batı kanadında Hadrianus Hamamları tamamlanır' } },
    { year: 150, label: { en: 'Bouleuterion flourishes; Aphrodisias marble sculpture school peaks', tr: 'Bouleuterion yükselir; Afrodisias mermer heykelcilik okulu zirvededir' } },
    { year: 200, label: { en: 'Tetrapylon erected at the entrance to the sanctuary of Aphrodite', tr: 'Afrodit kutsal alanının girişine Tetrapylon dikilir' } },
    { year: 350, label: { en: 'City walls built using spolia from earlier tombs and monuments', tr: 'Önceki mezar ve anıtlardan devşirme taşlarla kent surları örülür' } },
    { year: 500, label: { en: 'Temple of Aphrodite converted into a Christian cathedral basilica', tr: 'Afrodit Tapınağı Hristiyan katedral bazilikasına dönüştürülür' } },
    { year: 620, label: { en: '7th-century earthquake damages civic centre; town shrinks to Stauropolis', tr: '7. yüzyıl depremi kent merkezine zarar verir; yerleşim Stauropolis olarak küçülür' } },
  ],
  modernTimeline: [
    { year: 1961, label: { en: 'Kenan Erim begins systematic NYU excavations at Aphrodisias', tr: 'Kenan Erim Afrodisias’ta sistematik NYU kazılarını başlatır' } },
    { year: 1979, label: { en: 'Aphrodisias Archaeological Museum opens on site', tr: 'Afrodisias Arkeoloji Müzesi ören yerinde açılır' } },
    { year: 1990, label: { en: 'Anastylosis of the Tetrapylon completed', tr: 'Tetrapylon’un ayağa kaldırılması tamamlanır' } },
    { year: 2017, label: { en: 'Inscribed as a UNESCO World Heritage Site', tr: 'UNESCO Dünya Mirası Listesi’ne alınır' } },
  ],
  // every built monument has two reconstruction renders, captured with window.__captureRenders() in the dev server
  landmarks: landmarks.map((l) => ({
    ...l,
    renders: l.builder ? [`/renders/${l.id}.jpg`, `/renders/${l.id}-2.jpg`] : l.renders,
    paintings: l.paintings ?? PAINTINGS[l.id],
    audio: l.audio ?? narration(l.id),
  })),
  plan: {
    wallsBuilt: 350,
    wallsUntil: 700,
    // Circuit traced from the OpenStreetMap site boundary, which follows the tree-lined line of the Late Antique
    // walls visible in the satellite imagery (it wraps the Stadium, which was built into the north wall).
    walls: [
      [[37.70831, 28.73024], [37.7063, 28.72978], [37.70581, 28.72865], [37.7051, 28.72743], [37.7051, 28.72662], [37.70495, 28.7263], [37.70486, 28.72589], [37.70471, 28.72588], [37.70443, 28.72497], [37.70462, 28.72483], [37.70456, 28.72401], [37.70448, 28.7236], [37.70442, 28.72339], [37.70448, 28.72315], [37.7043, 28.72179], [37.70433, 28.72098], [37.70474, 28.71989], [37.70524, 28.71935], [37.70603, 28.71898], [37.70718, 28.71909], [37.70887, 28.7186], [37.71025, 28.71827], [37.71141, 28.71863], [37.712, 28.72037], [37.71207, 28.72049], [37.71233, 28.72047], [37.71258, 28.72049], [37.71279, 28.72041], [37.71298, 28.72067], [37.7131, 28.72106], [37.71305, 28.72341], [37.71278, 28.72373], [37.71262, 28.7238], [37.71259, 28.72477], [37.7119, 28.72479], [37.71187, 28.72538], [37.71142, 28.72595], [37.71086, 28.72617], [37.71052, 28.72614], [37.71039, 28.72799], [37.70919, 28.72858], [37.70893, 28.7288], [37.70869, 28.72912], [37.7085, 28.72974], [37.70831, 28.73024]],
    ],
    streets: [
      // north–south street past the east face of the Tetrapylon, the Sebasteion propylon and the Agora Gate
      { line: [[37.71188, 28.72512], [37.71005, 28.72531], [37.70866, 28.72543], [37.7073, 28.72555]], main: true, built: -30 },
      // from the street through the Tetrapylon to the temple forecourt
      { line: [[37.71004, 28.72531], [37.70992, 28.72395]], built: 20 },
    ],
    zones: [
      { id: 'sanctuary', kind: 'sacred', label: { en: 'Sanctuary of Aphrodite', tr: 'Afrodit Kutsal Alanı' }, poly: [[37.70943, 28.72419], [37.71033, 28.7241], [37.71023, 28.72263], [37.70933, 28.72272]] },
      { id: 'north-agora-zone', kind: 'civic', label: { en: 'North Agora', tr: 'Kuzey Agora' }, poly: [[37.70837, 28.72434], [37.70892, 28.72428], [37.70883, 28.72298], [37.70828, 28.72304]] },
      { id: 'south-agora-zone', kind: 'civic', label: { en: 'South Agora', tr: 'Güney Agora' }, poly: [[37.70766, 28.72531], [37.70828, 28.72524], [37.7081, 28.72273], [37.70748, 28.7228]] },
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
  ruins: RUINS,
  ruinLabels: RUIN_LABELS,
  tour: ([
    {
      id: 'welcome',
      title: { en: 'The Marble City', tr: 'Mermer Kent' },
      at: [37.7091, 28.7240],
      view: { bearing: 215, elev: 30, dist: 1100 },
      flight: 3.5,
      spin: 0.3,
      text: {
        en: 'Welcome to Aphrodisias in ancient Caria. Set beside rich Babadağ marble quarries, the city became famous across the Roman Empire for its sanctuary of Aphrodite and its master sculptors.',
        tr: 'Antik Karya’daki Afrodisias’a hoş geldiniz. Zengin Babadağ mermer ocaklarının yanında kurulan kent, Afrodit kutsal alanı ve usta heykeltıraşlarıyla Roma İmparatorluğu boyunca ün kazandı.',
      },
    },
    {
      id: 'tetrapylon',
      title: { en: 'Through the Tetrapylon', tr: 'Tetrapylon’dan Geçiş' },
      landmark: 'tetrapylon',
      view: { bearing: 70, elev: 18, dist: 69 },
      text: {
        en: 'The sixteen-columned Tetrapylon framed the ceremonial turn from the main north–south avenue toward the Temple of Aphrodite — no doors, pure marble theatre.',
        tr: 'On altı sütunlu Tetrapylon, ana kuzey–güney caddesinden Afrodit Tapınağı’na yönelen tören geçişini çerçevelerdi — kapısız, saf mermer ihtişamı.',
      },
    },
    {
      id: 'temple',
      title: { en: 'Sanctuary of Aphrodite', tr: 'Afrodit Kutsal Alanı' },
      landmark: 'temple-of-aphrodite',
      view: { bearing: 125, elev: 26, dist: 172 },
      text: {
        en: 'At the heart of the city stood the Ionic marble Temple of Aphrodite, later transformed into a vast Christian cathedral basilica whose columns still rise above the plateau.',
        tr: 'Kentin kalbinde yükselen İon düzenindeki Afrodit Tapınağı, geç antik dönemde dev bir Hristiyan katedral bazilikasına dönüştürüldü ve sütunları bugün hâlâ ayaktadır.',
      },
    },
    {
      id: 'bouleuterion',
      title: { en: 'Bouleuterion & Sculptors’ Quarter', tr: 'Bouleuterion ve Heykeltıraşlar Mahallesi' },
      landmark: 'bouleuterion',
      view: { bearing: 5, elev: 32, dist: 138 },
      text: {
        en: 'Just south of the sanctuary lies the roofed marble Bouleuterion — and right behind its wall, excavators discovered a sculptor’s workshop filled with unfinished statues and iron chisels.',
        tr: 'Kutsal alanın hemen güneyinde üstü kapalı mermer Bouleuterion yer alır; duvarının hemen ardında yarım kalmış heykellerle dolu bir heykeltıraş atölyesi bulundu.',
      },
    },
    {
      id: 'sebasteion',
      title: { en: 'The Sebasteion', tr: 'Sebasteion' },
      landmark: 'sebasteion',
      view: { bearing: 290, elev: 24, dist: 172 },
      text: {
        en: 'Two three-storey marble porticoes lined this 90-metre processional way, carrying nearly two hundred relief panels celebrating Aphrodite and the Julio-Claudian emperors.',
        tr: '90 metrelik bu tören yolunu çevreleyen üç katlı iki mermer portik, Afrodit’i ve Julio-Claudian imparatorlarını yücelten yaklaşık iki yüz kabartma panoyu taşırdı.',
      },
    },
    {
      id: 'south-agora',
      title: { en: 'South Agora & Palm Pool', tr: 'Güney Agora ve Palmiyeli Havuz' },
      landmark: 'south-agora',
      view: { bearing: 20, elev: 30, dist: 288 },
      text: {
        en: 'Shaded by plane and palm trees, the Portico of Tiberius framed a 170-metre reflecting pool crowned by over six hundred carved marble heads and garlands.',
        tr: 'Çınar ve palmiyelerin gölgelediği Tiberius Portiği, altı yüzden fazla yontulmuş mermer baş ve girlandla bezeli 170 metrelik bir süs havuzunu çevrelermişti.',
      },
    },
    {
      id: 'hadrianic-baths',
      title: { en: 'Baths of Hadrian', tr: 'Hadrianus Hamamları' },
      landmark: 'hadrianic-baths',
      view: { bearing: 70, elev: 28, dist: 213 },
      text: {
        en: 'Closing the western end of the South Agora, the Baths of Hadrian offered vaulted steam halls supplied by aqueducts from Babadağ.',
        tr: 'Güney Agora’nın batı ucunu kapatan Hadrianus Hamamları, Babadağ’dan gelen su kemerleriyle beslenen tonozlu sıcak salonlar sunardı.',
      },
    },
    {
      id: 'theatre',
      title: { en: 'Theatre & Archive Wall', tr: 'Tiyatro ve Arşiv Duvarı' },
      landmark: 'theatre',
      view: { bearing: 79, elev: 30, dist: 195 },
      text: {
        en: 'Carved into the prehistoric mound, the Theatre’s stage wall preserves the Archive Wall — imperial Roman decrees carved in marble guaranteeing the city’s freedom and tax immunity.',
        tr: 'Prehistorik höyüğe yaslanan Tiyatro’nun sahne duvarı, kentin özgürlüğünü ve vergi muafiyetini güvence altına alan Roma imparatorluk fermanlarını (Arşiv Duvarı) korur.',
      },
    },
    {
      id: 'stadium',
      title: { en: 'The Great Stadium', tr: 'Büyük Stadyum' },
      landmark: 'stadium',
      view: { bearing: 20, elev: 28, dist: 379 },
      text: {
        en: 'At the northern edge of the city lies one of antiquity’s best-preserved stadiums — 270 metres long with curved ends, seating up to thirty thousand spectators.',
        tr: 'Kentin kuzey ucunda antik çağın en iyi korunmuş stadyumlarından biri uzanır — iki ucu yuvarlak, 270 metre uzunluğunda ve otuz bine yakın seyirci kapasiteli.',
      },
    },
  ] as TourStep[]).map((s) => ({ ...s, audio: s.audio ?? narration('tour-' + s.id) })),
  viewpoints: [
    { id: 'overview', label: { en: 'City overview', tr: 'Kentin geneli' }, at: [37.7091, 28.7240], bearing: 215, elev: 32, dist: 1100 },
    { id: 'stadium', label: { en: 'Stadium', tr: 'Stadyum' }, at: [37.71265, 28.72208], bearing: 20, elev: 28, dist: 380 },
    { id: 'sanctuary', label: { en: 'Temple & Tetrapylon', tr: 'Tapınak ve Tetrapylon' }, at: [37.70995, 28.7243], bearing: 110, elev: 26, dist: 240 },
    { id: 'agora-baths', label: { en: 'South Agora & Baths', tr: 'Güney Agora ve Hamamlar' }, at: [37.7079, 28.7233], bearing: 20, elev: 28, dist: 330 },
  ],
  credits: [
    'Elevation: AWS Terrain Tiles (Mapzen/SRTM); Imagery: Esri World Imagery',
    'Historical sources: UNESCO World Heritage List (1519); NYU / Oxford Aphrodisias Excavations',
    'Mapped ruin footprints: © OpenStreetMap contributors, available under the Open Database Licence (ODbL).',
    'Photography: Wikimedia Commons contributors (CC BY / CC0 / Public Domain; per-photo credits in panel)',
  ],
  waterPreset: 'none',
  grid: {
    axisFrom: [37.71188, 28.72512],
    axisTo: [37.7073, 28.72555],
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
    // central quarters only, kept inside the wall circuit (which closes in on the street north-east of the Tetrapylon)
    region: [
      [37.7116, 28.7236],
      [37.7116, 28.7256],
      [37.7107, 28.7261],
      [37.7103, 28.7272],
      [37.7064, 28.7272],
      [37.7064, 28.7214],
      [37.7100, 28.7214],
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
      { term: 'Tetrapylon', en: 'Four-way ceremonial gateway of four column clusters.', tr: 'Dört sütun grubundan oluşan dört yönlü tören kapısı.' },
      { term: 'Sebasteion', en: 'Sanctuary dedicated to the Roman imperial cult (Sebastos = Augustus).', tr: 'Roma imparatorluk kültüne adanmış kutsal alan.' },
      { term: 'Bouleuterion', en: 'Roofed council house where the city assembly met.', tr: 'Kent meclisinin toplandığı üstü kapalı yapı.' },
      { term: 'Anastylosis', en: 'Re-erecting a ruined monument using its original fallen blocks.', tr: 'Yıkılmış bir anıtın özgün taşlarıyla yeniden ayağa kaldırılması.' },
      { term: 'Spolia', en: 'Earlier carved stone blocks reused in later buildings or fortifications.', tr: 'Daha eski yapı veya mezarlardan devşirilip yeniden kullanılan taş bloklar.' },
    ],
    numbers: [
      { v: '12', en: 'major monuments mapped with CC photos', tr: 'ana anıt CC fotoğraflarla haritalandı' },
      { v: '270 m', en: 'length of the ancient stadium (~30,000 seats)', tr: 'antik stadyum uzunluğu (~30.000 seyirci)' },
      { v: '~200', en: 'sculpted marble relief panels in the Sebasteion', tr: 'Sebasteion’daki yontulmuş mermer kabartma pano' },
      { v: '2017', en: 'UNESCO World Heritage inscription', tr: 'UNESCO Dünya Mirası tescili' },
    ],
    heroLandmarks: ['tetrapylon', 'temple-of-aphrodite', 'sebasteion', 'stadium', 'theatre', 'south-agora', 'hadrianic-baths', 'bouleuterion'],
  },
}

export default aphrodisiasPack
