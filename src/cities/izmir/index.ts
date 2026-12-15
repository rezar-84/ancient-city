import type { CityPack, LL } from '../types'
import type { Landmark } from '../../content/types'
import { builders } from './builders'

const text = (en: string, tr: string) => ({ en, tr })
const tourism = 'https://izmir.ktb.gov.tr/'
const early = tourism + 'EN-239229/bayrakli--tepekule-smyrna.html'
const castle = tourism + 'EN-239232/kadifekale-velvet-castle.html'
const note = text('Dates mark chapters. Models and locations are illustrative. Terrain follows modern elevation, including the approximate shoreline. The 2046 park is speculative.',
  'Tarihler dönemleri işaretler. Modeller ve konumlar temsilidir. Arazi ve yaklaşık kıyı çizgisi güncel yükseklik verilerine dayanır. 2046 parkı hayalî bir tasarımdır.')

// Years are timeline anchors for the illustrated periods, not exact foundation dates.
function stop(id: string, built: number, at: LL, builder: string, dist: number, name: Landmark['name'],
  period: Landmark['period'], summary: Landmark['summary'], url: string, builderOpts?: Landmark['builderOpts']): Landmark {
  return { id, built, lat: at[0], lon: at[1], builder, builderOpts, name, period, summary,
    category: builder === 'temple' ? 'sacred' : builder === 'fortress' ? 'defence' : 'civic',
    facts: { en: [note.en], tr: [note.tr] }, images: [],
    sources: [{ title: url.split('/')[2], url }], view: { bearing: 32, elev: 32, dist } }
}

const landmarks = [
  stop('yesilova', -6500, [38.44173, 27.21436], 'settlement', 76, text('Yeşilova Mound', 'Yeşilova Höyüğü'),
    text('Neolithic', 'Neolitik'), text('About 8,500 years ago, people settled on the Bornova plain. The cluster of houses suggests the scale of village life.',
    'Yaklaşık 8.500 yıl önce insanlar Bornova Ovası’na yerleşti. Evler dönemin köy yaşamını canlandırıyor.'), 'https://www.visitizmir.org/en/Icerik/176'),
  stop('tepekule', -3000, [38.463, 27.168], 'settlement', 80, text('Old Smyrna', 'Eski Smyrna'),
    text('Bronze Age', 'Tunç Çağı'), text('The story shifts to Bayraklı. Excavations at Tepekule trace settlement back to around 3000 BCE.',
    'Şimdi Bayraklı’dayız. Tepekule kazıları yerleşimin MÖ 3000 dolaylarına uzandığını gösteriyor.'), early),
  stop('athena', -700, [38.4643, 27.1694], 'temple', 105, text('Sanctuary of Athena', 'Athena Kutsal Alanı'),
    text('Archaic', 'Arkaik'), text('The earliest surviving traces of the temple of Athena date to around 725–700 BCE.',
    'Athena Tapınağı’nın günümüze ulaşan en eski izleri MÖ 725–700 dolaylarına tarihlenir.'), early, { eraPhase: 'hellenistic' }),
  stop('pagos', -300, [38.41389, 27.14583], 'fortress', 142, text('Pagos · Kadifekale', 'Pagos · Kadifekale'),
    text('Hellenistic', 'Helenistik'), text('By about 300 BCE, the city had moved towards Mount Pagos. Look down from the ridge towards the bay.',
    'MÖ 300 dolaylarında kent artık Pagos Dağı çevresindeydi. Sırttan aşağıya, körfeze doğru bakın.'), castle),
  stop('agora', 178, [38.4181, 27.1389], 'agora', 530, text('Smyrna Agora', 'Smyrna Agorası'),
    text('Roman', 'Roma'), text('After the earthquake of 178 CE, Smyrna rebuilt its civic square. Inscriptions record who helped the city.',
    'MS 178 depreminden sonra Smyrna kent meydanını yeniden inşa etti. Yazıtlar kente kimlerin yardım ettiğini anlatır.'),
    'https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=AGR01'),
  stop('han', 1745, [38.42139, 27.13306], 'inn', 116, text('Kızlarağası Han', 'Kızlarağası Hanı'),
    text('Ottoman', 'Osmanlı'), text('Merchants once arrived here near the harbour castle. The courtyard inn was completed in 1745.',
    'Liman Kalesi yakınında tüccarları ağırlayan avlulu han 1745’te tamamlandı.'), 'https://www.izmir.bel.tr/tr/kizlaragasihani/218'),
  stop('konak', 1901, [38.4189, 27.1287], 'clock', 85, text('Konak Clock Tower', 'Konak Saat Kulesi'),
    text('Late Ottoman', 'Geç Osmanlı'), text('The octagonal tower opened in 1901. Look for the small fountain canopies at its base.',
    'Sekizgen kule 1901’de açıldı. Kaidesindeki küçük sebil külahlarına bakın.'), tourism + 'TR-77373/saat-kulesi.htmlen'),
  stop('kulturpark', 1936, [38.42778, 27.14472], 'gardens', 220, text('Kültürpark', 'Kültürpark'),
    text('Republic', 'Cumhuriyet'), text('Kültürpark was founded in 1936. This imagined pavilion sits among rows of shade trees.',
    'Kültürpark 1936’da kuruldu. Bu temsili pavyon gölge veren ağaçların arasında yer alıyor.'), 'https://izmir.bel.tr/CKYuklenen/icerik_sayfalari/Yeni_Klasor/Kentrehberi_i%C3%A72.pdf#page=22'),
  stop('bayrakli', 2014, [38.449352, 27.180125], 'skyline', 705, text('Bayraklı · Folkart Towers', 'Bayraklı · Folkart Towers'),
    text('Modern İzmir', 'Günümüz İzmir’i'), text('The twin towers opened in 2014. After the tour, switch to Today to compare this study with the modern skyline.',
    'İkiz kuleler 2014’te açıldı. Turdan sonra modeli güncel kent silüetiyle karşılaştırmak için Bugün görünümüne geçin.'), 'https://en.wikipedia.org/wiki/Folkart_Towers'),
  stop('meles', 2046, [38.414, 27.158], 'river', 286, text('2046 concept · Meles', '2046 tasarımı · Meles'),
    text('2046 concept', '2046 tasarımı'), text('İzmir is creating green spaces along the Meles in Yeşildere. Our 2046 concept adds solar canopies and footbridges. These are imagined additions.',
    'İzmir, Yeşildere’de Meles Çayı boyunca yeşil alanlar oluşturuyor. 2046 için hayal ettiğimiz güneş panelli gölgelikler ve yaya köprüleri tasarım önerileridir.'),
    'https://izmir.bel.tr/tr/Haberler/yesildere-de-yesil-donusum-basladi/59950/156'),
]
const bbox = { s: 38.38, n: 38.5, w: 27.073, e: 27.233 }
const history = 'https://izmir.meb.gov.tr/www/ilimizin-tarihcesi/icerik/1'
// Revisit a site from another angle when the historical event has no new building.
function chapter(year: number, id: string, landmark: string, title: Landmark['name'], detail: Landmark['summary'],
  bearing: number, source = history) {
  return { year, id, landmark, title, text: detail, source, view: { bearing, elev: 24, dist: 185 } }
}
const chapters = [
  ...landmarks.map(l => ({ year: l.built, id: l.id, landmark: l.id, title: l.name,
    text: l.summary, modernTerrain: l.builder === 'skyline', view: l.view!, source: l.sources[0].url })),
  chapter(-545, 'persian', 'tepekule', text('Persian conquest', 'Pers fethi'),
    text('Persian forces devastated Old Smyrna. The houses here illustrate the earlier settlement.',
      'Pers orduları Eski Smyrna’yı tahrip etti. Buradaki evler önceki yerleşimi canlandırıyor.'), 110),
  chapter(-133, 'rome', 'pagos', text('Roman rule', 'Roma yönetimi'),
    text('Attalus III left his kingdom to Rome. From the hill, trace the route down to the trading port.',
      'III. Attalos krallığını Roma’ya bıraktı. Tepeden ticaret limanına inen yolu gözünüzde canlandırın.'), 5),
  chapter(395, 'byzantine', 'pagos', text('Byzantine İzmir', 'Bizans döneminde İzmir'),
    text('When the empire split in 395, Smyrna became part of the Eastern Roman Empire. Byzantine cisterns survive on Pagos.',
      '395’te imparatorluk ikiye ayrılınca Smyrna Doğu Roma’da kaldı. Pagos’ta Bizans sarnıçları günümüze ulaştı.'), 155),
  chapter(1081, 'medieval', 'pagos', text('Çaka Bey and the contested port', 'Çaka Bey ve liman mücadelesi'),
    text('Çaka Bey took İzmir in 1081. Byzantine forces later returned. In the 14th century the Aydınoğulları ruled the upper town.',
      'Çaka Bey 1081’de İzmir’i aldı. Daha sonra Bizans kuvvetleri geri döndü. 14. yüzyılda yukarı kenti Aydınoğulları yönetti.'), 270,
    tourism + 'EN-110167/narlidere.html'),
  chapter(1426, 'ottoman', 'pagos', text('Ottoman İzmir', 'Osmanlı İzmir’i'),
    text('In 1426 the Ottomans ended Aydınoğulları rule. Settlement grew down the hillside towards the harbour.',
      '1426’da Osmanlılar Aydınoğulları Beyliği’ne son verdi. Yerleşim yamaçtan limana doğru genişledi.'), 350),
  chapter(1922, 'independence', 'konak', text('September 1922', 'Eylül 1922'),
    text('On 9 September Turkish forces entered İzmir, ending the Greek occupation that began in 1919. Days later a fire destroyed much of the city.',
      '9 Eylül’de Türk ordusu İzmir’e girdi ve 1919’da başlayan Yunan işgali sona erdi. Birkaç gün sonra çıkan yangın kentin büyük bölümünü yok etti.'), 220),
].sort((a, b) => a.year - b.year)
const timeline = chapters.map(({ year, title, text, source }) => ({ year, label: title, detail: text, source }))
for (const l of landmarks) {
  const sources = new Set(chapters.filter(c => c.landmark === l.id).map(c => c.source))
  l.sources = [...sources].map(url => ({ title: url.split('/')[2], url }))
  l.groundOffset = 0
  if (l.builder === 'skyline') l.pinHeight = 205
  if (l.id === 'tepekule') l.pinOffsetX = -10
  if (l.id === 'athena') l.pinOffsetX = 10
}

export const izmirPack: CityPack = {
  id: 'izmir', assetBase: '/cities/izmir', name: text('İzmir', 'İzmir'), languages: ['en', 'tr'],
  subtitle: text('From Yeşilova to an imagined 2046', 'Yeşilova’dan hayalimizdeki 2046’ya'),
  tagline: text('Across the bay, through time', 'Körfez boyunca, zaman içinde'), planNote: note,
  center: [38.44, 27.153], bbox, geoidOffsetM: 38.93, defaultYear: 2026, todayYear: 2026, yearRange: [-6500, 2046],
  defaultCamera: { explore: { bearing: 0, elev: 55, dist: 10100 }, planHeight: 14000, maxDistance: 16000 },
  capabilities: { walk: false, ar: false, print: true }, builders, waterPreset: 'none',
  landmarks, timeline, modernTimeline: timeline.filter(e => e.year >= 1900 && e.year <= 2026), tour: chapters,
  eras: chapters.map((c, i) => ({ id: c.id, from: c.year, to: chapters[i + 1]?.year ?? 2047,
    color: ['#935939', '#b6905a', '#607f74', '#65869e'][i % 4], label: landmarks.find(l => l.id === c.id)?.period ?? c.title })),
  viewpoints: landmarks.map(l => ({ id: l.id, label: l.name, at: [l.lat, l.lon], ...l.view! })),
  plan: { wallsBuilt: -300, wallsUntil: 2046, walls: [], streets: [], zones: [] },
  planView: { ...bbox, relief: true, imgBox: bbox, underlay: '/terrain/sat_ancient_2k.jpg' }, ruins: [], ruinLabels: [],
  credits: ['AWS Terrain Tiles (Mapzen/SRTM)', 'Esri World Imagery', 'İzmir İl Kültür ve Turizm Müdürlüğü', 'İzmir Büyükşehir Belediyesi'],
}
