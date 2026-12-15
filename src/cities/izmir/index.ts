import type { CityPack, LL } from '../types'
import type { Landmark } from '../../content/types'
import { builders } from './builders'

const text = (en: string, tr: string) => ({ en, tr })
const tourism = 'https://izmir.ktb.gov.tr/'
const early = tourism + 'TR-77427/smyrna-tepekule--bayrakli.html'
const castle = tourism + 'EN-239232/kadifekale-velvet-castle.html'
const note = text('The models show selected periods. Locations and forms are approximate. The landscape uses modern imagery. The 2046 park is speculative.',
  'Modeller seçili dönemleri gösterir. Konumlar ve biçimler yaklaşık, arazi görüntüleri günceldir. 2046 parkı hayalî bir tasarımdır.')

// Years are timeline anchors for the illustrated periods, not exact foundation dates.
function stop(id: string, built: number, at: LL, builder: string, dist: number, name: Landmark['name'],
  period: Landmark['period'], summary: Landmark['summary'], url: string, builderOpts?: Landmark['builderOpts']): Landmark {
  return { id, built, lat: at[0], lon: at[1], builder, builderOpts, name, period, summary,
    category: builder === 'temple' ? 'sacred' : builder === 'fortress' ? 'defence' : 'civic',
    facts: { en: [period.en], tr: [period.tr] }, disputed: note, images: [],
    sources: [{ title: url.split("/")[2], url }], view: { bearing: 32, elev: 32, dist } }
}

const landmarks = [
  stop('yesilova', -6500, [38.44173, 27.21436], 'settlement', 76, text('Yeşilova Mound', 'Yeşilova Höyüğü'),
    text('Neolithic', 'Neolitik'), text('About 8,500 years ago, people settled on the Bornova plain. The cluster of houses suggests the scale of village life.',
    'Yaklaşık 8.500 yıl önce insanlar Bornova Ovası’na yerleşti. Evler dönemin köy yaşamını canlandırıyor.'), 'https://www.visitizmir.org/en/Icerik/176'),
  stop('tepekule', -3000, [38.463, 27.168], 'settlement', 80, text('Old Smyrna', 'Eski Smyrna'),
    text('Bronze Age', 'Tunç Çağı'), text('The story shifts to Bayraklı. Excavations at Tepekule trace settlement back to around 3000 BCE.',
    'Şimdi Bayraklı’dayız. Tepekule kazıları yerleşimin MÖ 3000 dolaylarına uzandığını gösteriyor.'), early),
  stop('athena', -700, [38.4643, 27.1694], 'temple', 105, text('Sanctuary of Athena', 'Athena Kutsal Alanı'),
    text('Archaic', 'Arkaik'), text('In Old Smyrna, gifts offered to Athena carry some of the city’s early writing.',
    'Eski Smyrna’da Athena’ya sunulan armağanların üzerinde kentin ilk yazı örneklerinden bazıları görülür.'), early, { eraPhase: 'hellenistic' }),
  stop('pagos', -300, [38.41389, 27.14583], 'fortress', 142, text('Pagos · Kadifekale', 'Pagos · Kadifekale'),
    text('Hellenistic', 'Helenistik'), text('The city moved towards Mount Pagos. Look down from the ridge towards the bay.',
    'Kent Pagos Dağı çevresine taşındı. Sırttan aşağıya, körfeze doğru bakın.'), castle),
  stop('agora', 178, [38.4181, 27.1389], 'agora', 330, text('Smyrna Agora', 'Smyrna Agorası'),
    text('Roman', 'Roma'), text('After the earthquake of 178 CE, Smyrna rebuilt its civic square. The basilica lined the north side.',
    'MS 178 depreminden sonra Smyrna kent meydanını yeniden inşa etti. Kuzeyde bazilika uzanıyordu.'),
    tourism + 'EN-239225/agora.html', { width: 165, length: 125 }),
  stop('han', 1745, [38.42139, 27.13306], 'inn', 116, text('Kızlarağası Han', 'Kızlarağası Hanı'),
    text('Ottoman', 'Osmanlı'), text('Merchants once arrived here near the harbour castle. The courtyard inn was completed in 1745.',
    'Liman Kalesi yakınında tüccarları ağırlayan avlulu han 1745’te tamamlandı.'), 'https://www.izmir.bel.tr/tr/kizlaragasihani/218'),
  stop('konak', 1901, [38.4189, 27.1287], 'clock', 59, text('Konak Clock Tower', 'Konak Saat Kulesi'),
    text('Late Ottoman', 'Geç Osmanlı'), text('The octagonal tower opened in 1901. Look for the small fountain canopies at its base.',
    'Sekizgen kule 1901’de açıldı. Kaidesindeki küçük sebil külahlarına bakın.'), tourism + 'TR-77373/saat-kulesi.htmlen'),
  stop('kulturpark', 1936, [38.42778, 27.14472], 'gardens', 220, text('Kültürpark', 'Kültürpark'),
    text('Republic', 'Cumhuriyet'), text('Kültürpark opened in 1936. This imagined pavilion sits among rows of shade trees.',
    'Kültürpark 1936’da açıldı. Bu temsili pavyon gölge veren ağaçların arasında yer alıyor.'), 'https://www.wikidata.org/wiki/Q6067386'),
  stop('bayrakli', 2014, [38.449352, 27.180125], 'skyline', 435, text('Bayraklı · Folkart Towers', 'Bayraklı · Folkart Towers'),
    text('Modern İzmir', 'Günümüz İzmir’i'), text('The twin towers opened in 2014. Switch to Today to compare this study with the modern skyline.',
    'İkiz kuleler 2014’te açıldı. Modeli güncel kent silüetiyle karşılaştırmak için Bugün görünümüne geçin.'), 'https://en.wikipedia.org/wiki/Folkart_Towers'),
  stop('meles', 2046, [38.414, 27.158], 'river', 217, text('2046 concept · Meles', '2046 tasarımı · Meles'),
    text('2046 concept', '2046 tasarımı'), text('İzmir is creating green spaces along the Meles in Yeşildere. Our 2046 concept adds solar canopies and footbridges. These are imagined additions.',
    'İzmir, Yeşildere’de Meles Çayı boyunca yeşil alanlar oluşturuyor. 2046 için hayal ettiğimiz güneş panelli gölgelikler ve yaya köprüleri tasarım önerileridir.'),
    'https://izmir.bel.tr/tr/Haberler/yesildere-de-yesil-donusum-basladi/59950/156'),
]
const bbox = { s: 38.38, n: 38.5, w: 27.073, e: 27.233 }
const timeline = landmarks.map(l => ({ year: l.built, label: l.name, detail: l.summary, source: l.sources[0].url }))
const tour = landmarks.map(l => ({ id: l.id, landmark: l.id, title: l.name, text: l.summary, view: l.view! }))
tour.splice(5, 0, { id: 'byzantine', landmark: 'pagos', title: text('Byzantine Kadifekale', 'Bizans döneminde Kadifekale'),
  text: text('Return to Pagos. Byzantine remains here sit alongside traces of the Hellenistic, Roman and Ottoman city.',
    'Pagos’a dönüyoruz. Burada Bizans kalıntıları Helenistik, Roma ve Osmanlı dönemlerinin izleriyle yan yana.'),
  view: { bearing: 155, elev: 22, dist: 170 } })

export const izmirPack: CityPack = {
  id: 'izmir', assetBase: '/cities/izmir', name: text('İzmir', 'İzmir'), languages: ['en', 'tr'],
  subtitle: text('From Yeşilova to an imagined 2046', 'Yeşilova’dan hayalimizdeki 2046’ya'),
  tagline: text('Across the bay, through time', 'Körfez boyunca, zaman içinde'), planNote: note,
  center: [38.44, 27.153], bbox, geoidOffsetM: 38.93, defaultYear: 2026, yearRange: [-6500, 2046],
  defaultCamera: { explore: { bearing: 310, elev: 50, dist: 7800 }, planHeight: 11500, maxDistance: 16000 },
  capabilities: { walk: false, ar: false, print: true }, builders, waterPreset: 'none',
  landmarks, timeline, modernTimeline: timeline.filter(e => e.year >= 1900 && e.year <= 2026), tour,
  eras: landmarks.map((l, i) => ({ id: l.id, from: l.built, to: landmarks[i + 1]?.built ?? 2047,
    color: ['#935939', '#b6905a', '#607f74', '#65869e'][i % 4], label: l.period })),
  viewpoints: landmarks.map(l => ({ id: l.id, label: l.name, at: [l.lat, l.lon], ...l.view! })),
  plan: { wallsBuilt: -300, wallsUntil: 2046, walls: [], streets: [], zones: [] },
  planView: { ...bbox, imgBox: bbox, underlay: '/terrain/sat_2k.jpg' }, ruins: [], ruinLabels: [],
  credits: ['AWS Terrain Tiles (Mapzen/SRTM)', 'Esri World Imagery', 'İzmir İl Kültür ve Turizm Müdürlüğü', 'İzmir Büyükşehir Belediyesi'],
}
