import { creativeId } from './ad-creative'

export const channels = ['Digital', 'TV', 'Publishing'] as const
export type Channel = typeof channels[number]

export const inventory = {
  Digital: {
    icon: 'globe', description: 'Websites & apps', properties: ['Moneycontrol', 'News18.com', 'Firstpost', 'CNBCTV18.com'],
    formats: [
      { name: 'Display', icon: 'image', description: 'High-impact banners and rich media.', placements: ['Homepage banner', 'Article banner', 'App banner'], rate: 120 },
      { name: 'Video', icon: 'video', description: 'Engaging video across sites and apps.', placements: ['Pre-roll', 'Mid-roll', 'Outstream'], rate: 240 },
    ], platforms: ['Mobile', 'Desktop', 'Tablet'], unit: 'impressions', minimum: 5000,
  },
  TV: {
    icon: 'tv', description: 'Broadcast channels', properties: ['CNN-News18', 'CNBC-TV18', 'News18 India', 'News18 Regional'],
    formats: [
      { name: 'Commercial spot', icon: 'video', description: 'Run a timed spot during ad breaks.', placements: ['Prime time', 'Daytime', 'Run of channel'], rate: 20000 },
      { name: 'On-screen branding', icon: 'image', description: 'Appear alongside programming.', placements: ['L-band', 'Aston band'], rate: 10000 },
    ], platforms: ['National feed', 'Regional feed'], unit: 'spots', minimum: 20000,
  },
  Publishing: {
    icon: 'paper', description: 'Print & magazines', properties: ['Forbes India', 'Overdrive'],
    formats: [
      { name: 'Print display', icon: 'image', description: 'Book high-visibility print space.', placements: ['Full page', 'Half page', 'Quarter page'], rate: 50000 },
      { name: 'Advertorial', icon: 'paper', description: 'Tell your story in a sponsored feature.', placements: ['Sponsored page', 'Sponsored spread'], rate: 75000 },
    ], platforms: ['National edition', 'Regional edition'], unit: 'insertions', minimum: 50000,
  },
} as const

export const objectives = ['Awareness', 'Consideration', 'Website traffic'] as const
export const states = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam',
  'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
export const ages = ['18–24', '25–34', '35–44', '45–54', '55+']
export const genders = ['Any gender', 'Female', 'Male']
export const callsToAction = ['Learn more', 'Shop now', 'Sign up', 'Visit website']
export const trackers = ['None', 'Impression', 'Click']
export const timeBands = ['All Day', '9 AM to 4 PM', '4 PM to 12 AM', '6 AM to 12 PM', '12 PM to 6 PM', '6 PM to 12 AM', '12 AM to 6 AM'] as const
export const publishingPlacements = ['Any Available', 'Front page', 'Back Page'] as const

export type FormatSelection = { format: string; placement: string }
export type PlatformCreative = { platform: string; adCreative: string | null }
export type CreativeAssignment = { id: string; adType: string; adCreative: string | null; format?: string; title?: string; cta?: string; platformCreatives?: PlatformCreative[] }
export const inventoryModes = ['eligible', 'specific'] as const
export type ChannelConfig = FormatSelection & {
  channel: Channel; property: string; additionalFormats?: FormatSelection[]
  inventoryMode?: typeof inventoryModes[number]; properties?: string[]
  platforms: string[]; region: string; regions?: string[]; timeBand?: typeof timeBands[number];
  publishingPlacement?: typeof publishingPlacements[number];
  adType?: string | null;
  adCreative?: string | null;
  creativeAssignments?: CreativeAssignment[];
  age: string; gender: string; title: string; cta: string; url: string; tracker: string;
  allocatedBudget?: number | null;
  // Retained for reading and preserving older saved plans only.
  start?: string; end?: string; budget?: number;
}
export type AdSet = ChannelConfig & { name: string; additionalChannels?: ChannelConfig[] }
export const channelConfigs = ({ name: _name, additionalChannels, ...first }: AdSet): ChannelConfig[] => [first, ...(additionalChannels ?? [])]
export type Plan = { name: string; brand: string; objective: typeof objectives[number]; start: string; end: string; budget: number; adSets: AdSet[] }
export const freshPlan = (): Plan => ({ name: 'Untitled campaign', brand: '', objective: 'Awareness', start: '', end: '', budget: 0, adSets: [] })
export const maxCampaignBudget = 25 * channels.length * 100000000
export const freshChannel = (channel: Channel): ChannelConfig => ({
  channel, format: '', property: '', inventoryMode: 'eligible', properties: [],
  placement: '', platforms: [], region: '', regions: [], age: '',
  ...(channel === 'TV' ? { timeBand: 'All Day' as const } : {}),
  ...(channel === 'Publishing' ? { publishingPlacement: 'Any Available' as const } : {}),
  gender: 'Any gender', title: '', cta: '', url: '', tracker: 'None',
})
export const freshSet = (n = 1): AdSet => ({ ...freshChannel('Digital'), name: `Ad set ${String(n).padStart(2, '0')}` })
export function selectedRegions(a: { regions?: unknown; region?: unknown }): string[] {
  const values = Array.isArray(a.regions) ? a.regions : a.region ? [a.region] : []
  return [...new Set(values.filter((value): value is string => typeof value === 'string' && (states.includes(value) || value === 'Delhi NCR')))]
}
export const targetingSummary = (a: ChannelConfig) => a.channel === 'TV' ? a.timeBand || 'All Day' : [
  ...a.platforms, selectedRegions(a).join(', ') || 'All regions',
  a.channel === 'Publishing' ? a.publishingPlacement || 'Any Available' : '',
  a.age, a.gender !== 'Any gender' ? a.gender : '',
].filter(Boolean).join(' · ')
export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`
export const number = (n: number) => n.toLocaleString('en-IN')
export function today() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  return ['year', 'month', 'day'].map(k => parts.find(p => p.type === k)?.value).join('-')
}
const iso = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v
export const days = (a: Pick<Plan, 'start' | 'end'>) => iso(a.start) && iso(a.end) && a.end >= a.start ? (Date.parse(a.end) - Date.parse(a.start)) / 86400000 + 1 : 0
export const scheduleValid = (p: Plan) => days(p) > 0 && p.start >= today()
export const formatSelections = ({ format, placement, additionalFormats }: ChannelConfig): FormatSelection[] =>
  [...(format ? [{ format, placement }] : []), ...(additionalFormats ?? [])]
export const packFormats = ([first, ...additionalFormats]: FormatSelection[]) =>
  ({ format: first?.format ?? '', placement: first?.placement ?? '', additionalFormats })
export const selectedFormats = (a: ChannelConfig) => formatSelections(a).flatMap(({ format, placement }) => {
  const option = inventory[a.channel].formats.find(f => f.name === format)
  return option ? [{ ...option, placement }] : []
})
export const adTypeOptions = (a: ChannelConfig): string[] => a.channel === 'Digital'
  ? [...new Set(selectedFormats(a).flatMap(format => [...format.placements]))] : []
export const creativeAssignments = (a: ChannelConfig): CreativeAssignment[] => (a.creativeAssignments?.length ? a.creativeAssignments : [{ id: 'creative-1', adType: a.adType || '', adCreative: a.adCreative || null }])
    .map(row => ({ ...row, format: row.format ?? (a.channel === 'TV' && formatSelections(a).length === 1 ? a.format : ''), title: row.title ?? a.title, cta: row.cta ?? a.cta, platformCreatives: row.platformCreatives ?? a.platforms.map(platform => ({ platform, adCreative: row.adCreative })) }))
export const creativeForPlatform = (row: CreativeAssignment, platform: string): string | null =>
  row.platformCreatives ? row.platformCreatives.find(file => file.platform === platform)?.adCreative ?? null : row.adCreative
export const creativeAssignmentComplete = (row: CreativeAssignment, platforms: string[]) =>
  !!row.adType && platforms.length > 0 && platforms.every(platform => !!creativeForPlatform(row, platform))
export const creativeFileIds = (a: ChannelConfig): string[] => [...new Set(a.channel === 'Digital'
  ? creativeAssignments(a).flatMap(row => row.platformCreatives?.flatMap(file => file.adCreative ? [file.adCreative] : []) ?? (row.adCreative ? [row.adCreative] : []))
  : creativeAssignments(a).flatMap(row => row.adCreative ? [row.adCreative] : []))]
export const creativeTypeSummary = (a: ChannelConfig) => creativeAssignments(a).map(row => row.adType).filter(Boolean).join(', ')
export const creativePlatformSummary = (a: ChannelConfig) => creativeAssignments(a).filter(row => row.adType).map(row =>
  `${row.adType}: ${a.platforms.map(platform => `${platform}${creativeForPlatform(row, platform) ? ' (attached)' : ' (not added)'}`).join(', ')}`,
).join('; ')
const formatCost = (a: ChannelConfig) => selectedFormats(a).reduce((total, format) => total + format.rate, 0)
export const minimumBudget = (a: ChannelConfig) => Math.max(inventory[a.channel].minimum, a.channel === 'Digital' ? 0 : formatCost(a))
export const validChannelBudget = (c: ChannelConfig) => c.allocatedBudget == null ||
  (Number.isSafeInteger(c.allocatedBudget) && c.allocatedBudget >= minimumBudget(c) && c.allocatedBudget <= maxCampaignBudget)
export function inventorySelection(config: Pick<ChannelConfig, 'channel' | 'inventoryMode' | 'properties' | 'property'>) {
  const { channel, inventoryMode, properties, property } = config
  const mode = inventoryMode ?? (property ? 'specific' : 'eligible')
  const requested = properties ?? (!inventoryMode && property ? [property] : [])
  return { mode, properties: inventory[channel].properties.filter(name => requested.includes(name)) }
}
export function inventorySummary(config: ChannelConfig) {
  const { mode, properties } = inventorySelection(config)
  return mode === 'eligible' ? 'All eligible inventory' : properties.join(', ') || 'No outlets selected'
}
export function setupValid(a: ChannelConfig) {
  const formats = selectedFormats(a)
  const selection = inventorySelection(a)
  return formats.length > 0 && formats.length === formatSelections(a).length
    && (selection.mode === 'eligible' || selection.properties.length > 0)
}
export const targetingValid = (a: ChannelConfig) => a.channel === 'TV' ? timeBands.some(value => value === (a.timeBand ?? 'All Day')) : a.platforms.length > 0
export function webUrl(url: string) {
  try { return ['https:', 'http:'].includes(new URL(url).protocol) && !new URL(url).username && !new URL(url).password } catch { return false }
}
export const creativeValid = (a: ChannelConfig) => creativeAssignments(a).every(row => !!row.title?.trim() && (a.channel !== 'TV' || formatSelections(a).some(format => format.format === row.format))) && (a.channel !== 'Digital' || webUrl(a.url))
export const complete = (a: AdSet) => !!a.name.trim() && channelConfigs(a).every(c => setupValid(c) && targetingValid(c) && creativeValid(c))
export function campaignSetupError(p: Plan) {
  if (!scheduleValid(p)) return 'Select a campaign date range that starts today or later in Adset → Setup.'
  return ''
}
export function bookingError(p: Plan) {
  if (!p.brand.trim()) return 'Select or create a brand to continue.'
  const setupError = campaignSetupError(p)
  if (setupError) return setupError
  if (!p.name.trim() || !p.adSets.length || !p.adSets.every(complete)) return 'Name your campaign and complete setup, targeting, and creative for every ad set.'
  const configs = p.adSets.flatMap(channelConfigs)
  const invalid = configs.find(c => !validChannelBudget(c))
  if (invalid) return `${invalid.channel}: Leave the channel budget blank or enter at least ${money(minimumBudget(invalid))} in Adset → Setup.`
  return ''
}
export const estimate = (a: ChannelConfig, budget: number) => {
  const formats = selectedFormats(a)
  if (!formats.length) return null
  const digital = a.channel === 'Digital'
  const initialCost = digital ? 0 : formats.reduce((total, format) => total + format.rate, 0)
  if (budget < initialCost) return 0
  const share = (budget - initialCost) / formats.length
  const multiplier = digital && (a.age || selectedRegions(a).length || a.gender !== 'Any gender') ? 1.2 : 1
  return formats.reduce((total, format) => total
    + Math.floor(share / Math.round(format.rate * multiplier) * (digital ? 1000 : 1)) + (digital ? 0 : 1), 0)
}

const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}
const text = (v: unknown, max = 100) => typeof v === 'string' ? v.trim().slice(0, max) : ''
const choice = (v: unknown, list: readonly string[]) => typeof v === 'string' && list.includes(v) ? v : ''
const date = (v: unknown) => typeof v === 'string' && iso(v) ? v : ''
const amount = (v: unknown, max: number) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= max ? v : 0
export class BookingInputError extends Error {}

function cleanChannel(a: Record<string, unknown>, channel: Channel): ChannelConfig {
  const options = inventory[channel]
  const hasAssignments = channel === 'Digital' && a.creativeAssignments != null
  if (!hasAssignments && a.adCreative != null && !creativeId(a.adCreative)) throw new BookingInputError(`${channel}: Select a valid uploaded creative.`)
  if (a.regions != null && (!Array.isArray(a.regions) || a.regions.length > states.length + 1 || a.regions.some(value => typeof value !== 'string' || (!states.includes(value) && value !== 'Delhi NCR')))) {
    throw new BookingInputError(`${channel}: Select only available states and Union Territories.`)
  }
  if (channel === 'TV' && a.timeBand != null && !timeBands.some(value => value === a.timeBand)) {
    throw new BookingInputError('TV: Select an available time band.')
  }
  if (channel === 'Publishing' && a.publishingPlacement != null && !publishingPlacements.some(value => value === a.publishingPlacement)) {
    throw new BookingInputError('Publishing: Select an available placement.')
  }
  const availableAdTypes = channel === 'Digital' ? options.formats
    .filter(format => format.name === a.format || (Array.isArray(a.additionalFormats) && a.additionalFormats.some(raw => obj(raw).format === format.name)))
    .flatMap(format => [...format.placements]) : []
  if (channel === 'Digital' && !hasAssignments && a.adType != null && a.adType !== '' && !availableAdTypes.some(value => value === a.adType)) {
    throw new BookingInputError('Digital: Select an ad type available for the selected ad formats.')
  }
  const assignments: CreativeAssignment[] = []
  if (hasAssignments) {
    const maxRows = inventory.Digital.formats.reduce((count, format) => count + format.placements.length, 0)
    if (!Array.isArray(a.creativeAssignments) || !a.creativeAssignments.length || a.creativeAssignments.length > maxRows) {
      throw new BookingInputError('Digital: Add one creative section per available ad type.')
    }
    const ids = new Set<string>()
    const types = new Set<string>()
    for (const raw of a.creativeAssignments) {
      const row = obj(raw)
      const id = creativeId(row.id)
      if (!id || ids.has(id)) throw new BookingInputError('Digital: Each creative section must have a unique ID.')
      ids.add(id)
      const adType = row.adType == null ? '' : row.adType
      if (typeof adType !== 'string' || (adType && (!availableAdTypes.some(value => value === adType) || types.has(adType)))) {
        throw new BookingInputError('Digital: Select each available ad type at most once.')
      }
      if (adType) types.add(adType)
      if (row.adCreative != null && !creativeId(row.adCreative)) throw new BookingInputError('Digital: Select a valid file for each creative section.')
      const platformCreatives: PlatformCreative[] = []
      if (row.platformCreatives != null) {
        if (!Array.isArray(row.platformCreatives) || row.platformCreatives.length > inventory.Digital.platforms.length) {
          throw new BookingInputError('Digital: Add one creative file per platform.')
        }
        const platforms = new Set<string>()
        for (const rawFile of row.platformCreatives) {
          const file = obj(rawFile)
          const platform = choice(file.platform, inventory.Digital.platforms)
          if (!platform || platforms.has(platform)) throw new BookingInputError('Digital: Select each available creative platform at most once.')
          if (file.adCreative != null && !creativeId(file.adCreative)) throw new BookingInputError('Digital: Select a valid creative file for each platform.')
          platforms.add(platform)
          platformCreatives.push({ platform, adCreative: creativeId(file.adCreative) })
        }
      } else {
        platformCreatives.push(...inventory.Digital.platforms.filter(platform => Array.isArray(a.platforms) && a.platforms.includes(platform)).map(platform => ({ platform, adCreative: creativeId(row.adCreative) })))
      }
      assignments.push({ id, adType, adCreative: creativeId(row.adCreative), title: text(row.title ?? a.title, 24), cta: choice(row.cta ?? a.cta, callsToAction), platformCreatives })
    }
  } else if (channel !== 'Digital' && a.creativeAssignments != null) {
    if (!Array.isArray(a.creativeAssignments) || !a.creativeAssignments.length || a.creativeAssignments.length > 50) throw new BookingInputError(`${channel}: Add up to 50 creative sections.`)
    const ids = new Set<string>()
    for (const raw of a.creativeAssignments) {
      const row = obj(raw)
      const id = creativeId(row.id)
      if (!id || ids.has(id) || (row.adCreative != null && !creativeId(row.adCreative))) throw new BookingInputError(`${channel}: Select valid creative files.`)
      ids.add(id)
      const selectedFormats = [a.format, ...(Array.isArray(a.additionalFormats) ? a.additionalFormats.map(item => obj(item).format) : [])].filter(Boolean)
      const format = row.format == null && selectedFormats.length === 1 ? selectedFormats[0] : row.format
      if (channel === 'TV' && format && (typeof format !== 'string' || !selectedFormats.includes(format))) throw new BookingInputError('TV: Select an ad format from the selected formats.')
      assignments.push({ id, adType: '', adCreative: creativeId(row.adCreative), format: channel === 'TV' && typeof format === 'string' ? format : '', title: text(row.title ?? a.title, 24) })
    }
  } else if (channel === 'Digital') {
    assignments.push({ id: 'creative-1', adType: choice(a.adType, availableAdTypes), adCreative: creativeId(a.adCreative), title: text(a.title, 24), cta: choice(a.cta, callsToAction), platformCreatives: inventory.Digital.platforms.filter(platform => Array.isArray(a.platforms) && a.platforms.includes(platform)).map(platform => ({ platform, adCreative: creativeId(a.adCreative) })) })
  }
  const property = choice(a.property, options.properties)
  const inventoryMode = inventoryModes.find(mode => mode === a.inventoryMode)
  const selection = inventorySelection({
    channel, property, inventoryMode,
    properties: inventoryMode && Array.isArray(a.properties) ? options.properties.filter(name => (a.properties as unknown[]).includes(name)) : undefined,
  })
  const format = options.formats.find(f => f.name === a.format)
  const extras = a.additionalFormats ?? []
  if (!Array.isArray(extras) || extras.length > options.formats.length - 1) {
    throw new BookingInputError(`${channel}: Select only the available ad formats.`)
  }
  const seen = new Set(format ? [String(format.name)] : [])
  const additionalFormats = extras.map(raw => {
    const selection = obj(raw)
    const option = options.formats.find(f => f.name === selection.format)
    if (!option || seen.has(option.name)) throw new BookingInputError(`${channel}: Select each available format at most once.`)
    seen.add(option.name)
    return { format: option.name, placement: choice(selection.placement, option.placements) }
  })
  const url = text(a.url, 500)
  const allocation = a.allocatedBudget
  if (allocation != null && (typeof allocation !== 'number' || !Number.isSafeInteger(allocation) || allocation < 1 || allocation > maxCampaignBudget)) {
    throw new BookingInputError(`${channel}: Enter a valid whole-rupee channel budget or leave it blank.`)
  }
  return {
    channel, property, inventoryMode: selection.mode, properties: selection.properties,
    ...packFormats([...(format ? [{ format: format.name, placement: choice(a.placement, format.placements) }] : []), ...additionalFormats]),
    ...(a.start != null ? { start: date(a.start) } : {}), ...(a.end != null ? { end: date(a.end) } : {}),
    ...(a.budget != null ? { budget: amount(a.budget, 100000000) } : {}),
    allocatedBudget: allocation ?? null,
    platforms: options.platforms.filter(v => Array.isArray(a.platforms) && a.platforms.includes(v)),
    regions: selectedRegions(a),
    adCreative: creativeId(a.adCreative),
    adType: channel === 'Digital' ? choice(a.adType, availableAdTypes) || null : null,
    ...(assignments.length ? { creativeAssignments: assignments } : {}),
    ...(channel === 'TV' ? { timeBand: timeBands.find(value => value === a.timeBand) ?? 'All Day' } : {}),
    ...(channel === 'Publishing' ? { publishingPlacement: publishingPlacements.find(value => value === a.publishingPlacement) ?? 'Any Available' } : {}),
    region: choice(a.region, [...states, 'Delhi NCR']), age: channel === 'Digital' ? choice(a.age, ages) : '',
    gender: channel === 'Digital' ? choice(a.gender, genders) || 'Any gender' : 'Any gender',
    title: text(a.title, 24), cta: channel === 'Digital' ? choice(a.cta, callsToAction) : '',
    url: channel === 'Digital' && webUrl(url) ? url : '', tracker: channel === 'Digital' ? choice(a.tracker, trackers) || 'None' : 'None',
  }
}

export function cleanPlan(input: unknown): Plan {
  const p = obj(input)
  const source = Array.isArray(p.adSets) ? p.adSets : []
  if (source.length > 25) throw new BookingInputError('A campaign can contain up to 25 ad sets.')
  const adSets = source.map(raw => {
    const a = obj(raw)
    const channel = channels.find(c => c === a.channel)
    if (!channel) throw new BookingInputError('Select a valid advertising channel for each ad set.')
    const extras = a.additionalChannels ?? []
    if (!Array.isArray(extras) || extras.length >= channels.length) throw new BookingInputError('Select up to three advertising channels per ad set.')
    const seen = new Set<Channel>([channel])
    const additionalChannels = extras.map(rawExtra => {
      const config = obj(rawExtra)
      const next = channels.find(c => c === config.channel)
      if (!next || seen.has(next)) throw new BookingInputError('Select each advertising channel at most once per ad set.')
      seen.add(next)
      return cleanChannel(config, next)
    })
    return { ...cleanChannel(a, channel), name: text(a.name, 80), additionalChannels }
  })
  // Preserve the legacy date range and stored budget without using the budget in the booking flow.
  const configs = adSets.flatMap(channelConfigs)
  const starts = configs.flatMap(c => c.start ? [c.start] : []).sort()
  const ends = configs.flatMap(c => c.end ? [c.end] : []).sort()
  return {
    name: text(p.name, 80), brand: text(p.brand, 80), objective: objectives.find(o => o === p.objective) ?? 'Awareness',
    start: p.start == null ? starts[0] ?? '' : date(p.start),
    end: p.end == null ? ends.at(-1) ?? '' : date(p.end),
    budget: p.budget == null ? configs.reduce((total, c) => total + (c.budget ?? 0), 0) : amount(p.budget, maxCampaignBudget),
    adSets,
  }
}
