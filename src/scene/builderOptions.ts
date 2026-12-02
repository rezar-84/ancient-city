/** Option names each shared monument builder reads from `Landmark.builderOpts`. A key that is not listed is
 * silently ignored by its builder, so `npm run city:check` rejects it. Keep in step with the generators' option
 * interfaces. Import-free so the check script and the unit tests can load it directly. */
export const PLACEMENT_OPTION_KEYS = ['back', 'sink'] as const

export const BUILDER_OPTION_KEYS: Record<string, readonly string[]> = {
  theatre: ['outerRadius', 'orchestraRadius', 'rows', 'rowHeight', 'rowDepth', 'sweepDegrees', 'stageWidth', 'stageDepth', 'stageHeight'],
  frontinusGate: ['archWidth', 'archHeight', 'depth', 'towerDiameter', 'towerHeight'],
  byzantineGate: ['width', 'height', 'depth', 'archWidth', 'archHeight', 'towerWidth', 'towerHeight'],
  colonnadedStreet: ['length', 'carriagewayWidth', 'porticoDepth', 'columnHeight', 'spacing', 'sides'],
  temple: ['width', 'length', 'podiumHeight', 'columnHeight', 'frontColumns', 'peripteral', 'eraPhase', 'grotto'],
  agora: ['width', 'length', 'stoaDepth', 'columnHeight', 'spacing', 'sides'],
  baths: ['width', 'depth', 'hallHeight', 'courtDepth', 'halls'],
  nymphaeum: ['width', 'height', 'wingDepth', 'basinDepth'],
  church: ['width', 'length', 'naveHeight', 'aisleHeight', 'apseRadius', 'tombChamber'],
  martyrium: ['size', 'innerDiameter', 'roomDepth', 'hallHeight', 'porticoDepth'],
  latrine: ['length', 'width', 'height', 'columnSpacing'],
  massing: ['width', 'depth', 'height', 'material', 'roof'],
  tetrapylon: ['span', 'columnHeight'],
  stadium: ['length', 'width', 'height', 'tiers', 'trackWidth'],
  celsusLibrary: ['width', 'depth', 'height'],
  sebasteion: ['length', 'wayWidth', 'storeyHeight', 'porticoDepth'],
  poolAgora: ['length', 'width', 'poolLength', 'poolWidth', 'columnHeight', 'porticoDepth', 'trees', 'gate'],
  arcuatedTemple: ['width', 'depth', 'columnHeight'],
  terraceHouses: ['width', 'depth', 'rise', 'terraces'],
}
