'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import {
  adTypeOptions, bookingError, campaignSetupError, channelConfigs, channels, complete, creativeAssignments, creativePlatformSummary, creativeTypeSummary, creativeValid, days, estimate, formatSelections, freshChannel, freshPlan, freshSet, packFormats, selectedFormats,
  inventory, inventorySelection, inventorySummary, maxCampaignBudget, minimumBudget, money, number, objectives, publishingPlacements, scheduleValid, selectedRegions, setupValid, states, targetingSummary, targetingValid, timeBands, today, validChannelBudget,
  type AdSet, type Channel, type ChannelConfig, type Plan,
} from '@/lib/booking'
import { createBrand, saveCampaign, workspace, type SavedCampaign } from '@/lib/local-workspace'
import Select, { DropdownField } from './dropdown'
import ChannelCreatives from './channel-creatives'
import DigitalCreatives from './digital-creatives'
import BusinessConfirmation from './business-confirmation'

const glyphs: Record<string, ReactNode> = {
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/></>,
  tv: <><rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 22h8m-4-4v4"/></>,
  paper: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8m-8 4h3m3 0h2"/></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.4"/><path d="m21 15-5-5-7 8m-6-3 2-2 4 4"/></>,
  video: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/></>,
  tune: <><path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></>,
  chart: <><path d="M4 4v16h16M8 15l4-4 3 2 5-6"/><path d="M16 7h4v4"/></>,
  bolt: <path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z"/>,
  user: <><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/></>,
  audience: <><circle cx="10" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 5a3 3 0 0 1 0 6m3 9v-2a5 5 0 0 0-2-4"/></>,
  megaphone: <><path d="M3 10v4a1 1 0 0 0 1 1h5l9 4V5l-9 4H4a1 1 0 0 0-1 1Zm3 5 2 5h3l-2-5m12-5v4"/></>,
  cursor: <path d="m5 3 15 9-7 1-3 7L5 3Z"/>,
  check: <path d="m5 12 5 5L20 7"/>,
  dotcheck: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.1.9-1.1 1.9m0 3h.01"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  back: <path d="M20 12H4m6 6-6-6 6-6"/>,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6"/>,
  pen: <><path d="m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15Z"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  list: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8m-8 6h8"/></>,
  save: <><path d="M5 3h11l4 4v14H4V3Z"/><path d="M8 3v6h8V3m-8 18v-7h8v7"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/></>,
  trash: <><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4m-4 4v2"/></>,
}
function Icon({ name, size = 19, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{glyphs[name]}</svg>
}
const panel = 'rounded-xl border border-line bg-white shadow-[0_2px_4px_#17243a05]'
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-[#cfd9e5] bg-white px-3 text-sm text-ink placeholder:text-muted/100'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold motion-safe:transition-colors disabled:cursor-not-allowed'
const primary = `${button} bg-action text-white hover:bg-[#114bbb] disabled:bg-slate-200 disabled:text-slate-600`
const secondary = `${button} border border-[#cfd9e5] bg-white text-ink hover:bg-slate-50`
const quiet = `${button} text-muted hover:bg-slate-100 hover:text-ink`

function HeaderNameField({ id, label, value, onChange, fallback, required }: { id: string; label: string; value: string; onChange: (name: string) => void; fallback?: string; required?: boolean }) {
  const nameInput = useRef<HTMLInputElement>(null)

  return <div className="relative flex min-w-0 items-center rounded-lg border border-[#cfd9e5] focus-within:border-action">
    <label htmlFor={id} className="absolute -top-2.5 left-2 bg-white px-1 text-sm leading-5 font-medium text-ink">{label}</label>
    <input id={id} ref={nameInput} className="min-h-11 min-w-0 flex-1 rounded-l-lg bg-transparent px-2.5 text-sm text-ink sm:px-3 sm:text-base" maxLength={80} value={value} required={required}
      onChange={event => onChange(event.target.value)}
      onBlur={event => onChange(event.target.value.trim() || fallback || '')}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
    />
    <button type="button" aria-label={`Edit ${label.toLowerCase()}`} className={`${quiet} w-11 shrink-0 px-0 text-ink`} onClick={() => { nameInput.current?.focus(); nameInput.current?.select() }}><Icon name="pen" size={17} /></button>
  </div>
}

function CampaignHeader({ name, saved, onNameChange, onClose, adSet }: { name: string; saved: boolean; onNameChange: (name: string) => void; onClose: () => void; adSet?: { name: string; onNameChange: (name: string) => void } }) {
  return <header aria-label="Campaign editor" className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-line bg-white px-4 pt-1 pb-2 sm:min-h-[62px] sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:px-6 sm:py-1.5 lg:grid-cols-[218px_minmax(0,1fr)_auto] lg:gap-x-7 lg:pl-0 xl:grid-cols-[234px_minmax(0,1fr)_auto]">
    <p className="flex min-h-8 items-center text-lg leading-tight font-bold tracking-tight sm:border-r sm:border-line sm:pr-6 sm:text-[22px] lg:pl-7">
      {saved ? 'Edit Campaign' : 'New Campaign'}
    </p>
    <div className={`col-span-2 row-start-2 mt-1 grid w-full min-w-0 gap-x-3 gap-y-4 sm:col-span-1 sm:row-start-1 sm:col-start-2 ${adSet ? 'max-w-[512px] grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))]' : 'max-w-[250px]'}`}>
      <HeaderNameField id="campaign-header-name" label="Campaign name" value={name} onChange={onNameChange} fallback={freshPlan().name} />
      {adSet && <HeaderNameField id="ad-set-header-name" label="Ad set name" value={adSet.name} onChange={adSet.onNameChange} required />}
    </div>
    <button type="button" aria-label="Close campaign editor" className={`${quiet} col-start-2 row-start-1 w-11 justify-self-end px-0 sm:col-start-3`} onClick={onClose}><Icon name="close" size={23} /></button>
  </header>
}

function Brand() {
  return <div className="flex shrink-0 items-center gap-2.5" aria-label="Network18 Ads">
    <div className="flex items-center gap-0.5"><span className="text-[20px] font-extrabold leading-none tracking-[-.07em] text-[#101828]">Network</span><span className="grid h-7 w-[29px] place-items-center rounded-[4px] bg-[#df2239] text-[19px] font-extrabold leading-none tracking-[-.08em] text-white">18</span></div>
    <span className="h-5 border-l border-[#d8e0e9]" /><span className="text-sm font-semibold text-muted">Ads</span>
  </div>
}
function Field({ label, required, children, hint }: { label: string; required?: boolean; children: ReactNode; hint?: string }) {
  return <DropdownField.Provider value={{ label, required }}><label className="grid min-w-0 gap-2 text-sm font-semibold"><span>{label}{required && <span className="ml-1 text-[#b91c32]">*</span>}</span>{children}{hint && <span className="font-normal text-muted">{hint}</span>}</label></DropdownField.Provider>
}
function BudgetField({ label, value, change, hint }: { label: string; value?: number; change: (value: number | undefined) => void; hint: string }) {
  return <Field label={label} hint={hint}>
    <div className="flex min-w-0 items-center rounded-lg border border-[#cfd9e5] bg-white focus-within:ring-2 focus-within:ring-action">
      <span aria-hidden="true" className="border-r border-line px-3 text-muted">₹</span>
      <input aria-label={label} className={`${field} border-0 focus:outline-none`} type="number" inputMode="numeric" min={1} max={maxCampaignBudget} step="1" placeholder="Enter amount" value={value ?? ''} onChange={e => change(e.target.value === '' ? undefined : e.target.valueAsNumber)} />
    </div>
  </Field>
}
function CardHeading({ title, icon, children, pageHeadingRef }: { title: string; icon: string; children?: ReactNode; pageHeadingRef?: Ref<HTMLHeadingElement> }) {
  const titleClass = 'text-[17px] font-bold tracking-[-.02em]'
  return <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
    <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#eaf1ff] text-action"><Icon name={icon} /></span>{pageHeadingRef ? <h1 ref={pageHeadingRef} tabIndex={-1} className={titleClass}>{title}</h1> : <h2 className={titleClass}>{title}</h2>}</div>{children}
  </div>
}
function Choice({ active, name, icon, description, onClick, multiple, disabled }: { active: boolean; name: string; icon: string; description: string; onClick: () => void; multiple?: boolean; disabled?: boolean }) {
  return <button type="button" aria-pressed={active} aria-disabled={disabled || undefined} onClick={disabled ? undefined : onClick} className={`relative flex min-h-[76px] min-w-0 flex-col items-start gap-1.5 rounded-lg border p-3 text-left sm:p-3.5 ${active ? 'border-action bg-[#eff5ff] ring-1 ring-action' : 'border-[#d7e0eb] bg-white hover:border-action'}`}>
    <div className="flex w-full items-center gap-2 pr-4"><Icon name={icon} size={20} className={active ? 'text-action' : 'text-muted'} /><span className="text-sm font-bold">{name}</span></div>
    <span className="text-sm leading-5 text-muted">{description}</span>
    <span aria-hidden="true" className={`absolute right-3 top-3.5 grid h-4 w-4 place-items-center border ${multiple ? 'rounded-sm' : 'rounded-full'} ${active ? 'border-action bg-action text-white' : 'border-[#98a9bf] bg-white'}`}>{active && <Icon name="check" size={11} />}</span>
  </button>
}

type AdFormat = (typeof inventory)[Channel]['formats'][number]

const formatPreviewLabels: Record<AdFormat['name'], string> = {
  Display: 'Web banner',
  Video: 'In-stream video',
  'Commercial spot': 'TV commercial',
  'On-screen branding': 'Broadcast overlay',
  'Print display': 'Print ad',
  Advertorial: 'Sponsored feature',
}
const rateUnits: Record<Channel, string> = {
  Digital: 'per 1,000 impressions',
  TV: 'per spot',
  Publishing: 'per insertion',
}

const formatSummary = (config: ChannelConfig) =>
  formatSelections(config).map(({ format, placement }) => placement ? `${format} — ${placement}` : format).join('; ')

function FormatPreview({ format }: { format: AdFormat }) {
  const [imageFailed, setImageFailed] = useState(false)
  const banner = format.name === 'Display'
  const print = format.name === 'Print display' || format.name === 'Advertorial'
  const editorial = format.name === 'Advertorial'
  const overlay = format.name === 'On-screen branding'
  const commercial = format.name === 'Commercial spot'
  const photo = <span className="relative grid h-full min-h-0 place-items-center overflow-hidden bg-[#243d64]">
    {imageFailed
      ? <span className="px-2 text-center text-sm font-medium text-white">Preview unavailable</span>
      : <Image src="/network18-format-preview.webp" alt="" fill sizes="(max-width: 540px) 85vw, 430px" className={`object-cover ${print ? 'object-[60%_center]' : ''}`} onError={() => setImageFailed(true)} />}
  </span>

  return <span aria-hidden="true" className={`relative grid aspect-video w-full shrink-0 place-items-center overflow-hidden ${print ? 'bg-[#e9e2d6]' : banner ? 'bg-[#e1ebfa]' : 'bg-[#12213b]'}`}>
    {(banner || print) ? <span className={`grid min-h-0 overflow-hidden border border-white/80 bg-white shadow-lg ${
      banner ? 'h-[76%] w-[80%] grid-rows-[auto_minmax(0,1fr)_auto] rounded-md' :
      'h-[78%] w-[65%] max-w-[18rem] grid-rows-[auto_minmax(0,1fr)] rounded-sm'
    }`}>
      <span className="flex items-center gap-1 border-b border-line px-2 py-1.5">
        {banner ? <><span className="size-1.5 rounded-full bg-[#94aacc]" /><span className="size-1.5 rounded-full bg-[#94aacc]" /><span className="size-1.5 rounded-full bg-[#94aacc]" /></>
          : <span className="font-serif text-sm leading-none font-bold text-ink">Travel Quarterly</span>}
      </span>
      <span className={`grid min-h-0 gap-1.5 p-1.5 ${editorial ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {photo}
        {editorial && <span className="grid content-start gap-1.5 py-1">
          <span className="font-serif text-sm leading-tight font-bold text-ink">A weekend in Jaipur</span>
          {[0, 1, 2].map(line => <span key={line} className={`h-0.5 rounded-full bg-[#b3bdcc] ${line === 2 ? 'w-2/3' : 'w-full'}`} />)}
        </span>}
      </span>
      {banner && <span className="grid grid-cols-3 gap-1.5 px-2 pb-2">{[0, 1, 2].map(line => <span key={line} className="h-1.5 rounded-sm bg-[#dce5f2]" />)}</span>}
    </span> : <span className={`relative block h-full w-full overflow-hidden ${commercial || overlay ? 'border-[min(1vw,8px)] border-[#12213b]' : ''}`}>
      {photo}
      {overlay ? <span className="absolute inset-x-0 bottom-0 border-l-4 border-[#78a9ff] bg-[#172d56] px-3 py-2 text-sm font-semibold text-white">Discover Jaipur</span>
        : <>
          <span className="absolute inset-0 grid place-items-center"><Icon name="video" size={34} className="drop-shadow-[0_2px_5px_#000] text-white" /></span>
          {!commercial && <span className="absolute inset-x-3 bottom-2.5 h-0.5 rounded-full bg-white/70"><span className="block h-full w-1/3 rounded-full bg-white" /></span>}
        </>}
    </span>}
    <span className="absolute top-2 left-2 rounded-md bg-[#142745] px-2 py-1 text-xs font-semibold text-white">{formatPreviewLabels[format.name]}</span>
  </span>
}

function FormatCard({ format, channel, active, select }: { format: AdFormat; channel: Channel; active: boolean; select: () => void }) {
  const id = useId()
  return <button type="button" aria-pressed={active} aria-labelledby={`${id}-name`} aria-describedby={`${id}-description ${id}-rate`} onClick={select}
    className={`flex min-w-0 flex-col overflow-hidden rounded-xl border bg-white text-left shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${active ? 'border-action ring-1 ring-action' : 'border-line hover:border-action'}`}>
    <FormatPreview format={format} />
    <span className="flex w-full flex-1 flex-col gap-3 p-4">
      <span className="grid gap-1.5">
        <span id={`${id}-name`} className="text-lg leading-tight font-bold tracking-tight text-ink">{format.name}</span>
        <span id={`${id}-description`} className="text-sm leading-5 text-muted">{format.description}</span>
      </span>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg bg-[#edf4ff] p-2.5">
        <span id={`${id}-rate`} className="grid gap-0.5 text-sm leading-5 text-muted">
          <span className="font-medium">Base rate</span>
          <span><span className="font-bold text-ink">{money(format.rate)}</span> {rateUnits[channel]}</span>
        </span>
        <span aria-hidden="true" className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold ${active ? 'bg-white text-action ring-1 ring-inset ring-action' : 'bg-action text-white'}`}>
          {active && <Icon name="check" size={15} />}{active ? 'Selected' : 'Select'}
        </span>
      </span>
    </span>
  </button>
}

const objectiveDetails: Record<Plan['objective'], { icon: string; description: string }> = {
  Awareness: { icon: 'megaphone', description: 'Get your brand in front of more people.' },
  Consideration: { icon: 'audience', description: 'Build interest in your products or services.' },
  'Website traffic': { icon: 'cursor', description: 'Bring more visitors to your website.' },
}

function ObjectiveChoices({ value, change }: { value: Plan['objective']; change: (objective: Plan['objective']) => void }) {
  return <fieldset className="min-w-0 border-t border-line">
    <legend className="sr-only">Campaign objective</legend>
    <p aria-hidden="true" className="mt-4 mb-3 text-sm font-semibold">Campaign objective <span className="ml-1 text-[#b91c32]">*</span></p>
    <div className="grid gap-3 sm:grid-cols-3">
      {objectives.map(objective => {
        const { icon, description } = objectiveDetails[objective]
        const active = value === objective
        return <label key={objective} className={`relative flex min-h-[108px] min-w-0 cursor-pointer flex-col gap-2 rounded-lg border p-4 has-focus-visible:ring-2 has-focus-visible:ring-action has-focus-visible:ring-offset-2 ${active ? 'border-action bg-[#eff5ff]' : 'border-[#d7e0eb] bg-white hover:border-[#8da8cb]'}`}>
          <input type="radio" name="campaign-objective" className="sr-only" value={objective} checked={active} onChange={() => change(objective)} aria-label={objective} aria-describedby={`objective-${icon}`} />
          <span className="flex items-start gap-2.5 pr-6 text-sm font-bold">
            <Icon name={icon} size={20} className={active ? 'text-action' : 'text-muted'} />{objective}
          </span>
          <span id={`objective-${icon}`} className="text-sm leading-5 text-muted">{description}</span>
          <span aria-hidden="true" className={`absolute top-4 right-4 grid h-4 w-4 place-items-center rounded-full border ${active ? 'border-action' : 'border-[#98a9bf]'}`}>
            {active && <span className="h-2 w-2 rounded-full bg-action" />}
          </span>
        </label>
      })}
    </div>
  </fieldset>
}

function PlacementPreview() {
  const [imageFailed, setImageFailed] = useState(false)

  return <figure aria-labelledby="placement-preview-title" className="flex min-w-0 flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border border-[#202b45] bg-[#090e1c] bg-[radial-gradient(ellipse_at_top_left,#253763,transparent_57%),radial-gradient(ellipse_at_bottom_right,#35203d,transparent_52%)] px-3 py-5 text-center text-white">
    <h2 id="placement-preview-title" className="text-2xl font-bold tracking-tight">App banner</h2>
    <div aria-hidden="true" className="relative w-full max-w-[276px]">
      <div className="mx-auto w-[74%] overflow-hidden rounded-[24px] border-2 border-[#64728e] bg-[#0d1526] p-1.5 shadow-[0_14px_40px_#0009]">
        <div className="overflow-hidden rounded-[17px] bg-[#101a2c]">
          <div className="mx-auto mt-2 mb-2.5 h-1.5 w-12 rounded-full bg-[#34425c]" />
          <div className="flex items-center justify-between gap-1 px-2 pb-2">
            <span className="flex items-center text-sm leading-none font-extrabold tracking-tight">Network<span className="ml-0.5 rounded-sm bg-[#bd1632] px-0.5 py-0.5">18</span></span>
            <span className="flex items-center gap-1 text-xs font-bold"><span className="size-1.5 rounded-full bg-[#ff6a7f]" />LIVE</span>
          </div>
          <div className="relative grid aspect-video place-items-center overflow-hidden bg-[linear-gradient(135deg,#162b52,#253d78)] text-sm font-semibold text-[#dde8ff]">
            <span>Newsroom</span>
            {!imageFailed && <Image src="/network18-newsroom.webp" alt="" fill sizes="196px" className="object-cover" onError={() => setImageFailed(true)} />}
          </div>
          <div className="h-[74px] border-b border-[#273651]" />
          <div className="p-2.5">
            <p className="mb-2 text-left text-sm font-semibold text-[#e2e9fb]">Top stories</p>
            <div className="grid grid-cols-3 gap-1.5">
              {['from-[#335085] to-[#152443]', 'from-[#66507c] to-[#251c3c]', 'from-[#275f63] to-[#152d3b]'].map(colors => <div key={colors} className={`grid h-9 place-items-center rounded-md bg-linear-to-br ${colors}`}><Icon name="video" size={16} className="text-white" /></div>)}
            </div>
            <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[#65748f]" />
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 top-[56%] flex h-[68px] -translate-y-1/2 items-center justify-between overflow-hidden rounded-md border border-[#ac8e62] bg-[linear-gradient(110deg,#241a19,#553624_67%,#20171b)] px-2.5 text-left text-[#fff0cf] shadow-[0_6px_20px_#000b]">
        <div className="relative z-10">
          <span className="block w-fit rounded-sm bg-[#f3cd84] px-1 text-xs leading-4 font-bold text-[#251813]">Ad</span>
          <span className="mt-1 block text-sm font-semibold tracking-tight">Aureline Watches</span>
        </div>
        <svg viewBox="0 0 68 90" className="absolute top-1/2 left-[57%] w-[62px] -translate-x-1/2 -translate-y-1/2" fill="none">
          <g transform="rotate(24 34 45)">
            <rect x="22" y="0" width="24" height="90" rx="5" fill="#71513b" stroke="#ad8b68" />
            <path d="M27 0v90m14-90v90" stroke="#b69473" strokeDasharray="2 2" />
            <rect x="55" y="41" width="6" height="8" rx="2" fill="#d2a471" />
            <circle cx="34" cy="45" r="23" fill="#bd8d5a" stroke="#ffe0a9" strokeWidth="2" />
            <circle cx="34" cy="45" r="19" fill="#21191c" stroke="#795a45" />
            <path d="M34 29v3m0 26v3m-16-16h3m26 0h3m-24-8 8 8 9-10" stroke="#ffe5b7" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="34" cy="45" r="2" fill="#ffe5b7" />
          </g>
        </svg>
        <span className="relative z-10 text-right text-sm leading-4 font-bold text-[#ffe1a3]">New<br />collection</span>
      </div>
    </div>
    <figcaption className="text-sm leading-5 text-[#c9d5ed]">Example of a banner in a mobile news feed.</figcaption>
  </figure>
}

type Stage = 'details' | 'sets' | 'setup' | 'targeting' | 'creative' | 'review' | 'campaigns' | 'completed'
type Saved = SavedCampaign
type ModalName = 'help' | 'exit' | 'estimate' | 'specs' | 'brand' | null
const editorStages: Stage[] = ['setup', 'targeting', 'creative']
const stepNames = { details: 'Campaign Details', sets: 'Adset', review: 'Review & Share' } as const
const pageTitles: Record<Stage, string> = {
  ...stepNames,
  setup: 'Setup',
  targeting: 'Targeting',
  creative: 'Creative',
  campaigns: 'My campaigns',
  completed: 'Plan saved',
}
const splitLayout = 'grid gap-4 lg:gap-5 min-[1100px]:grid-cols-[minmax(0,1fr)_292px] xl:grid-cols-[minmax(0,1fr)_308px] 2xl:grid-cols-[minmax(0,1fr)_360px]'

function Stepper({ stage, plan, unlocked, go }: { stage: Stage; plan: Plan; unlocked: number; go: (next: Stage) => void }) {
  const adActive = stage === 'sets' || editorStages.includes(stage)
  return <aside className="border-b border-line bg-white px-4 py-3 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-5 lg:py-7">
    <nav aria-label="Campaign progress">
      <ol className="flex flex-wrap gap-1 lg:block">
        {([
          { title: stepNames.details, destination: 'details', current: stage === 'details', done: stage !== 'details' && !!plan.brand, allowed: true },
          { title: stepNames.sets, destination: stage === 'details' && !plan.adSets.length ? 'setup' : 'sets', current: adActive, done: stage === 'review', allowed: !!plan.brand || adActive },
          { title: stepNames.review, destination: 'review', current: stage === 'review', done: false, allowed: plan.adSets.length > 0 },
        ] as const).map((item, i) => <li key={item.title} className="relative lg:pb-2">
          {item.destination !== 'review' && <span aria-hidden="true" className="absolute top-9 bottom-0 left-[21px] hidden w-px bg-line lg:block" />}
          <button aria-current={item.current ? 'step' : undefined} onClick={() => go(item.destination)} disabled={!item.allowed} className={`relative flex min-h-11 items-center gap-2 rounded-lg px-2 text-left text-sm font-semibold lg:w-full lg:gap-3 ${item.current ? 'text-action' : 'text-muted hover:bg-slate-50'}`}>
            <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${item.current ? 'bg-action text-white' : item.done ? 'bg-[#eaf2ff] text-action' : 'bg-[#edf1f6] text-muted'}`}>
              {item.done ? <Icon name="check" size={15} /> : i + 1}
            </span>{item.title}
          </button>
          {item.destination === 'sets' && editorStages.includes(stage) && <ol className="mt-0.5 ml-[21px] hidden border-l border-line lg:block">
            {editorStages.map((sub, j) => <li key={sub}>
              <button disabled={j > unlocked} aria-current={stage === sub ? 'step' : undefined} onClick={() => go(sub)} className={`relative -ml-px flex min-h-11 w-[calc(100%-4px)] items-center gap-2.5 rounded-r-md pl-4 text-left text-sm capitalize ${stage === sub ? 'bg-[#edf4ff] font-bold text-action' : 'text-muted enabled:hover:bg-slate-50'}`}>
                <span className={`absolute -left-[4px] h-2 w-2 rounded-full ${stage === sub ? 'bg-action' : j < unlocked ? 'bg-emerald-600' : 'bg-[#a6b3c3]'}`} />{pageTitles[sub]}
              </button>
            </li>)}
          </ol>}
        </li>)}
      </ol>
    </nav>
  </aside>
}

function ChannelTabs({ configs, active, select, children }: { configs: ChannelConfig[]; active: Channel; select: (channel: Channel) => void; children: ReactNode }) {
  const id = useId()
  const tabId = (channel: Channel) => `${id}-${channel}-tab`
  const panelId = (channel: Channel) => `${id}-${channel}-panel`

  if (configs.length === 1) {
    return <div className="@container min-w-0">
      <div className="grid min-w-0 gap-4">{children}</div>
    </div>
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = configs.length
    const next = event.key === 'ArrowRight' ? (index + 1) % count
      : event.key === 'ArrowLeft' ? (index - 1 + count) % count
      : event.key === 'Home' ? 0
      : event.key === 'End' ? count - 1 : null
    if (next === null) return
    event.preventDefault()
    const { channel } = configs[next]
    select(channel)
    document.getElementById(tabId(channel))?.focus()
  }

  return <div className="grid min-w-0 gap-5">
    <div role="tablist" aria-label="Selected advertising channels" className="flex flex-wrap justify-start gap-x-2">
      {configs.map(({ channel }, index) => <button key={channel} id={tabId(channel)} type="button" role="tab"
        aria-selected={channel === active} aria-controls={panelId(channel)} tabIndex={channel === active ? 0 : -1}
        onClick={() => select(channel)} onKeyDown={event => onTabKey(event, index)}
        className={`min-h-11 min-w-11 border-b-2 px-2.5 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action ${channel === active ? 'border-action text-action' : 'border-transparent text-muted hover:text-ink'}`}>
        {channel}
      </button>)}
    </div>
    {configs.map(({ channel }) => <div key={channel} id={panelId(channel)} role="tabpanel" aria-labelledby={tabId(channel)}
      hidden={channel !== active} tabIndex={channel === active ? 0 : -1} className="@container min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action">
      {channel === active && <div className="grid min-w-0 gap-4">{children}</div>}
    </div>)}
  </div>
}

type ChannelPatch = Partial<Omit<ChannelConfig, 'channel'>>
const packAdSet = (name: string, [first, ...additionalChannels]: ChannelConfig[]): AdSet => ({ ...first, name, additionalChannels })

const outletLabels: Record<Channel, string> = { Digital: 'websites and apps', TV: 'TV channels', Publishing: 'publications' }
const outletLogos: Record<(typeof inventory)[Channel]['properties'][number], { src: string; width: number; height: number }> = {
  Moneycontrol: { src: '/outlet-logos/moneycontrol.png', width: 180, height: 123 },
  'News18.com': { src: '/outlet-logos/news18.png', width: 180, height: 123 },
  Firstpost: { src: '/outlet-logos/firstpost.png', width: 1920, height: 445 },
  'CNBCTV18.com': { src: '/outlet-logos/cnbctv18.svg', width: 36, height: 24 },
  'CNN-News18': { src: '/outlet-logos/cnn-news18.png', width: 177, height: 101 },
  'CNBC-TV18': { src: '/outlet-logos/cnbctv18.svg', width: 36, height: 24 },
  'News18 India': { src: '/outlet-logos/news18-india.png', width: 184, height: 129 },
  'News18 Regional': { src: '/outlet-logos/news18-regional.png', width: 5679, height: 2559 },
  'Forbes India': { src: '/outlet-logos/forbes-india.png', width: 184, height: 129 },
  Overdrive: { src: '/outlet-logos/overdrive.png', width: 184, height: 129 },
}

function ChannelInventory({ config, update }: { config: ChannelConfig; update: (patch: ChannelPatch) => void }) {
  const id = useId()
  const { channel } = config
  const { mode, properties } = inventorySelection(config)
  const outlets = outletLabels[channel]
  return <fieldset className="min-w-0 rounded-xl border border-line p-4" aria-describedby={mode === 'eligible' ? `${id}-hint` : undefined}>
    <legend className="sr-only">{channel} — Channel selection</legend>
    <p aria-hidden="true" className="mb-2 flex items-center gap-2 text-sm font-bold">
      <Icon name={inventory[channel].icon} size={18} className="text-action" />{channel} — Channel selection
    </p>
    <div className="grid">
      {([
        ['eligible', `Across all eligible ${outlets} (recommended)`],
        ['specific', `Select specific ${outlets}`],
      ] as const).map(([option, label]) => <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-1 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-action">
        <input type="radio" name={id} value={option} checked={mode === option} onChange={() => update({ inventoryMode: option, properties })} className="size-4 shrink-0 accent-action" />
        {label}
      </label>)}
    </div>
    {mode === 'eligible' && <p id={`${id}-hint`} className="mt-2 rounded-lg bg-[#eff5ff] px-3 py-2.5 text-sm leading-5 text-muted">
      Your campaign can run across eligible {outlets} based on availability, targeting, and budget.
    </p>}
    {mode === 'specific' && <div role="group" aria-label={`Choose ${outlets}`} className="mt-3 grid gap-2 @min-[24rem]:grid-cols-2">
      {inventory[channel].properties.map(name => {
        const logo = outletLogos[name]
        return <label key={name} className="relative grid min-w-0 cursor-pointer justify-items-center gap-1.5 rounded-lg border border-line p-3 pt-7 text-center text-sm font-medium transition-colors hover:border-action has-checked:border-action has-checked:bg-[#eff5ff] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action">
          <input type="checkbox" className="absolute top-3 right-3 size-4 shrink-0 accent-action" checked={properties.includes(name)} onChange={event => update({ properties: event.target.checked ? [...properties, name] : properties.filter(value => value !== name) })} />
          <span aria-hidden="true" className="flex h-12 w-full items-center justify-center rounded-md bg-white px-2">
            <Image src={logo.src} alt="" width={logo.width} height={logo.height} className="h-10 w-full max-w-28 object-contain" />
          </span>
          <span>{name}</span>
        </label>
      })}
    </div>}
  </fieldset>
}

type DateRange = Pick<Plan, 'start' | 'end'>
const durationLabel = (plan: DateRange) => {
  const duration = days(plan)
  return duration ? `${duration} ${duration === 1 ? 'day' : 'days'}` : 'Not set'
}

const calendarMonth = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', month: 'long', year: 'numeric' })
const calendarDay = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', dateStyle: 'full' })
const shortDate = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })
const rangeText = ({ start, end }: DateRange) => shortDate.formatRange(new Date(start), new Date(end))
const monthStart = (date: string) => `${date.slice(0, 7)}-01`
const lastCalendarDate = '9999-12-31'
const dateKey = (date: Date) => date.getUTCFullYear() > 9999 ? lastCalendarDate : date.toISOString().slice(0, 10)
const shiftDay = (date: string, offset: number) => {
  const next = new Date(date)
  next.setUTCDate(next.getUTCDate() + offset)
  return dateKey(next)
}
const shiftMonth = (date: string, offset: number) => {
  const next = new Date(monthStart(date))
  next.setUTCMonth(next.getUTCMonth() + offset)
  const last = new Date(next)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  next.setUTCDate(Math.min(Number(date.slice(8)), last.getUTCDate()))
  return dateKey(next)
}
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function CampaignRangeField({ value, change, invalid }: { value: DateRange; change: (range: DateRange) => void; invalid: boolean }) {
  const id = useId()
  const calendarField = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const activeDay = useRef<HTMLButtonElement>(null)
  const shouldFocusDay = useRef(false)
  const min = today()
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(min)
  const [draft, setDraft] = useState<DateRange>({ start: value.start, end: value.end })
  const month = monthStart(cursor)
  const monthDate = new Date(month)
  const first = monthDate.getUTCDay()
  monthDate.setUTCMonth(monthDate.getUTCMonth() + 1, 0)
  const last = monthDate.getUTCDate()
  const weeks = Array.from({ length: Math.ceil((first + last) / 7) }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => row * 7 + column - first + 1))
  const canApply = draft.start >= min && days(draft) > 0
  useEffect(() => {
    if (open && shouldFocusDay.current) {
      activeDay.current?.focus()
      shouldFocusDay.current = false
    }
  }, [cursor, open])
  useEffect(() => {
    if (!open) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !calendarField.current?.contains(event.target)) {
        shouldFocusDay.current = false
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [open])

  function closeCalendar() {
    shouldFocusDay.current = false
    setOpen(false)
    trigger.current?.focus()
  }
  function toggleCalendar() {
    if (open) {
      closeCalendar()
      return
    }
    setDraft({ start: value.start, end: value.end })
    setCursor(value.start >= min ? value.start : min)
    setOpen(true)
  }
  function focusDate(date: string) {
    const next = date < min ? min : date
    if (next === cursor) return
    shouldFocusDay.current = true
    setCursor(next)
  }
  function onDateKey(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    const dayOfWeek = new Date(date).getUTCDay()
    const next = offset ? shiftDay(date, offset)
      : event.key === 'Home' ? shiftDay(date, -dayOfWeek)
      : event.key === 'End' ? shiftDay(date, 6 - dayOfWeek)
      : event.key === 'PageUp' ? shiftMonth(date, -1)
      : event.key === 'PageDown' ? shiftMonth(date, 1) : null
    if (next) { event.preventDefault(); focusDate(next) }
  }
  function selectDate(date: string) {
    setCursor(date)
    setDraft(current => current.start && !current.end && current.start >= min
      ? { start: date < current.start ? date : current.start, end: date < current.start ? current.start : date }
      : { start: date, end: '' })
  }

  return <div ref={calendarField} className="grid w-full max-w-sm gap-2" onBlur={event => {
    if (open && event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
      shouldFocusDay.current = false
      setOpen(false)
    }
  }} onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.preventDefault()
      closeCalendar()
    }
  }}>
    <span id={`${id}-label`} className="text-sm font-bold">Campaign duration <span aria-hidden="true" className="text-rose-700">*</span><span className="sr-only"> required</span></span>
    <div className={`relative ${open ? 'z-20' : ''}`}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={`${id}-calendar`} aria-labelledby={`${id}-label ${id}-value`} aria-invalid={invalid || undefined} onClick={toggleCalendar}
      className={`${field} flex items-center gap-2.5 py-2 text-left focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 ${open ? 'rounded-b-none' : ''}`}>
      <Icon name="calendar" className="text-action" size={18} /><span id={`${id}-value`} className={`flex-1 ${days(value) ? 'font-semibold' : 'text-muted'}`}>{days(value) ? rangeText(value) : 'Select date range'}</span><Icon name="down" size={16} className={`text-muted ${open ? 'rotate-180' : ''}`} />
    </button>
    <section id={`${id}-calendar`} aria-labelledby={`${id}-title`} hidden={!open}
      className="absolute inset-x-0 top-full max-h-[min(29rem,65dvh)] min-w-0 overflow-y-auto rounded-b-lg border border-t-0 border-[#cfd9e5] bg-white text-ink shadow-lg">
      <div className="border-b border-line px-4 py-3">
        <h2 id={`${id}-title`} className="font-bold">Select campaign dates</h2>
        <p className="mt-1 text-sm text-muted" aria-live="polite">{canApply ? `${rangeText(draft)} · ${durationLabel(draft)}` : draft.start && draft.start >= min ? `First day: ${shortDate.format(new Date(draft.start))}. Select the last day.` : 'Select the first and last day of the campaign.'}</p>
      </div>
      <div className="flex items-center justify-between px-2 py-1">
        <button type="button" aria-label="Previous month" aria-disabled={month <= monthStart(min)} className={`${quiet} w-11 px-0 aria-disabled:opacity-50`} onClick={() => { if (month > monthStart(min)) setCursor(shiftMonth(month, -1) < min ? min : shiftMonth(month, -1)) }}><Icon name="right" size={17} className="rotate-180" /></button>
        <h3 id={`${id}-month`} className="text-sm font-bold" aria-live="polite">{calendarMonth.format(new Date(month))}</h3>
        <button type="button" aria-label="Next month" aria-disabled={month === monthStart(lastCalendarDate)} className={`${quiet} w-11 px-0 aria-disabled:opacity-50`} onClick={() => { if (month < monthStart(lastCalendarDate)) setCursor(shiftMonth(month, 1)) }}><Icon name="right" size={17} /></button>
      </div>
      <table role="grid" aria-labelledby={`${id}-month`} aria-multiselectable="true" className="w-full table-fixed border-collapse text-center text-sm">
        <thead><tr>{weekdays.map(day => <th scope="col" key={day} aria-label={day} className="py-2 font-semibold text-muted">{day.slice(0, 2)}</th>)}</tr></thead>
        <tbody>{weeks.map((week, i) => <tr key={i}>{week.map(day => {
          if (day < 1 || day > last) return <td key={day} />
          const date = `${month.slice(0, 8)}${String(day).padStart(2, '0')}`
          const edge = date === draft.start || date === draft.end
          const selected = edge || (date > draft.start && date < draft.end)
          return <td key={day} aria-selected={selected} className="p-0">
            <button ref={cursor === date ? activeDay : null} type="button" tabIndex={cursor === date ? 0 : -1} disabled={date < min} aria-current={date === min ? 'date' : undefined} aria-label={`${calendarDay.format(new Date(date))}${edge ? date === draft.start && date === draft.end ? ', first and last day' : date === draft.start ? ', first day' : ', last day' : ''}`}
              onKeyDown={event => onDateKey(event, date)} onClick={() => selectDate(date)}
              className={`min-h-11 w-full focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action disabled:cursor-not-allowed disabled:text-[#777f8d] ${edge ? 'rounded-md bg-action font-bold text-white focus-visible:outline-white' : selected ? 'bg-[#eaf1ff] font-semibold text-action' : 'enabled:hover:bg-[#edf4ff]'} ${date === min ? 'underline underline-offset-4' : ''}`}>{day}</button>
          </td>
        })}</tr>)}</tbody>
      </table>
      <div className="mt-2 flex flex-wrap justify-end gap-2 border-t border-line p-3">
        <button type="button" className={quiet} onClick={closeCalendar}>Cancel</button>
        <button type="button" className={primary} disabled={!canApply} onClick={() => { change(draft); closeCalendar() }}>Apply dates</button>
      </div>
    </section>
    </div>
    {days(value) > 0 && <p className="text-sm text-muted" aria-live="polite">{durationLabel(value)}</p>}
  </div>
}

function Estimator({ ad, plan, sets, stage, edit, open }: { ad: ChannelConfig; plan: Plan; sets: ChannelConfig[]; stage: Stage; edit: () => void; open: () => void }) {
  const projected = sets.flatMap(c => {
    if (c.allocatedBudget == null || !validChannelBudget(c)) return []
    const delivery = estimate(c, c.allocatedBudget)
    return delivery === null ? [] : [{ delivery, channel: c.channel }]
  })
  const delivery = channels.flatMap(channel => {
    const entries = projected.filter(p => p.channel === channel)
    return entries.length ? [{ channel, total: entries.reduce((sum, p) => sum + p.delivery, 0) }] : []
  })
  const checklist = [
    ['Formats & inventory', setupValid(ad)],
    ['Campaign schedule', scheduleValid(plan)],
    ['Audience targeting', targetingValid(ad)],
  ] as const
  return <div className="grid content-start gap-4">
    <section className={`${panel} overflow-hidden`}>
      <div className="relative overflow-hidden border-b border-[#dce9fb] bg-[#edf4ff] px-5 pt-4 pb-4.5">
        <svg className="pointer-events-none absolute right-0 bottom-0 h-[92px] w-36 text-[#d2e3ff]" viewBox="0 0 144 92" aria-hidden="true" fill="none"><path d="M0 93h144M0 69h144M0 45h144M0 21h144M27 0v92M57 0v92M87 0v92M117 0v92" stroke="currentColor"/><path d="m0 88 29-15 23 2 28-24 21 6 43-34v70H0Z" fill="#dae8ff" fillOpacity=".7"/><path d="m0 88 29-15 23 2 28-24 21 6 43-34" stroke="#9dbdf7" strokeWidth="1.6"/></svg>
        <div className="relative flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#dce9ff] text-action"><Icon name="chart" size={17} /></span><h2 className="text-base font-bold">Campaign estimator</h2></div>
      </div>
      <div className="px-5 pt-3 pb-4">
        <dl className="mt-2 divide-y divide-line text-sm" aria-live="polite">
          <div className="flex justify-between gap-2 py-2.5"><dt className="text-muted">Duration</dt><dd className="font-bold">{durationLabel(plan)}</dd></div>
          {delivery.map(({ channel, total }) => <div key={channel} className="flex justify-between gap-2 py-2.5"><dt className="text-muted">Est. {inventory[channel].unit}</dt><dd className="font-bold">{number(total)}</dd></div>)}
        </dl>
        {delivery.length === 0 ? <p className="py-2 text-sm leading-5 text-muted">Choose one or more formats and enter a channel budget to see a delivery estimate.</p>
          : sets.some(c => c.allocatedBudget == null || !validChannelBudget(c)) && <p className="py-2 text-sm leading-5 text-muted">Estimates only include channels with a valid budget.</p>}
        {stage !== 'review' && <div className="mt-1.5 rounded-lg border border-line bg-[#f8faff] p-3">
          <h3 className="mb-2 text-sm font-bold">{ad.channel} checklist</h3>
          <ul className="grid gap-1.5">{checklist.map(([label, valid]) => <li key={label} className="flex items-center gap-2 text-sm text-muted"><Icon name="dotcheck" size={16} className={valid ? 'text-emerald-700' : 'text-[#71829b]'} />{label}</li>)}</ul>
        </div>}
        {(stage === 'targeting' || (stage === 'review' && sets.length > 0)) && <button type="button" onClick={edit} className="mt-1 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action hover:underline"><Icon name="pen" size={16} /> Edit dates and channel budgets</button>}
        <button type="button" onClick={open} className="mt-1 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-action hover:underline"><Icon name="info" size={16} /> How estimates work</button>
      </div>
    </section>
  </div>
}

export default function CampaignBuilder() {
  const [plan, setPlan] = useState(freshPlan)
  const [adSet, setAdSet] = useState(() => freshSet())
  const [activeChannel, setActiveChannel] = useState<Channel>('Digital')
  const [stage, setStage] = useState<Stage>('details')
  const [afterDetails, setAfterDetails] = useState<Stage>('setup')
  const [id, setId] = useState<Saved['id'] | null>(null)
  const [editing, setEditing] = useState<number | null>(null)
  const [saved, setSaved] = useState<Saved[]>([])
  const [brands, setBrands] = useState<string[]>([])
  const [localBrand, setLocalBrand] = useState('')
  const [modal, setModal] = useState<ModalName>(null)
  const [busy, setBusy] = useState(false)
  const [creativeUploading, setCreativeUploading] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [setStatus, setSetStatus] = useState('')
  const [filterStart, setFilterStart] = useState('')
  const [filterEnd, setFilterEnd] = useState('')
  const [showBusiness, setShowBusiness] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const brandReturnFocus = useRef<HTMLElement | null>(null)
  const pristine = useRef(true)
  const editor = editorStages.includes(stage)
  const configs = channelConfigs(adSet)
  const ad = configs.find(c => c.channel === activeChannel) ?? configs[0]
  const selectChannel = (channel: Channel) => {
    if (creativeUploading) { setError('Wait for your creative to finish saving.'); return }
    setActiveChannel(channel)
    setError('')
  }
  const change = (patch: ChannelPatch) => {
    setAdSet(a => packAdSet(a.name, channelConfigs(a).map(c => {
      if (c.channel !== ad.channel) return c
      const previousCreatives = creativeAssignments(c)
      const next = { ...c, ...patch }
      if (next.channel === 'TV') return { ...next, creativeAssignments: (patch.creativeAssignments ?? previousCreatives).map(row => ({ ...row, format: formatSelections(next).some(item => item.format === row.format) ? row.format : '' })) }
      if (next.channel !== 'Digital') return next
      const types = adTypeOptions(next)
      return {
        ...next, adType: null, adCreative: null,
        creativeAssignments: (patch.creativeAssignments ?? previousCreatives).map(row => types.includes(row.adType) ? row : { ...row, adType: '' }),
      }
    })))
    setError('')
  }
  const renderChannel = (render: (config: ChannelConfig, update: (patch: ChannelPatch) => void) => ReactNode) =>
    <ChannelTabs configs={configs} active={ad.channel} select={selectChannel}>{render(ad, change)}</ChannelTabs>
  function toggleChannel(channel: Channel) {
    const selected = configs.some(c => c.channel === channel)
    if (selected && configs.length === 1) return
    const next = selected ? configs.filter(c => c.channel !== channel) : [...configs, freshChannel(channel)]
    setAdSet(packAdSet(adSet.name, next))
    selectChannel(selected ? ad.channel === channel ? next[0].channel : ad.channel : channel)
  }
  const merge = () => {
    const adSets = [...plan.adSets]
    if (editor) editing === null ? adSets.push(adSet) : adSets.splice(editing, 1, adSet)
    return { ...plan, adSets }
  }
  const previewSets = (editor ? merge().adSets : plan.adSets).flatMap(channelConfigs)
  const unlocked = adSet.name.trim() && !campaignSetupError(plan) && configs.every(c => setupValid(c) && validChannelBudget(c))
    ? configs.every(targetingValid) ? 2 : 1 : 0
  const loadWorkspace = async () => {
    const result = await workspace()
    setSaved(result.campaigns)
    setBrands(result.brands)
    if (result.error) setError(result.error)
  }
  useEffect(() => { void loadWorkspace() }, [])
  useEffect(() => {
    if (pristine.current) { pristine.current = false; return }
    heading.current?.focus({ preventScroll: true })
    content.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [stage])
  useEffect(() => {
    if (modal && !dialog.current?.open) dialog.current?.showModal()
    else if (!modal && dialog.current?.open) dialog.current.close()
  }, [modal])
  useEffect(() => {
    if (error || notice) { content.current?.scrollTo(0, 0); window.scrollTo(0, 0) }
  }, [error, notice])

  function go(next: Stage) {
    setShowBusiness(false)
    if (creativeUploading) { setError('Wait for your creative to finish saving.'); return }
    if (stage === 'details' && (next === 'sets' || next === 'review' || editorStages.includes(next))) {
      if (!plan.brand.trim()) { setError('Select or create a brand to continue.'); return }
    }
    setError('')
    setNotice('')
    if (next === 'details' && (editor || stage === 'sets' || stage === 'review')) setAfterDetails(stage)
    if (editor && !editorStages.includes(next) && next !== 'campaigns') {
      setPlan(merge())
      if (editing === null) setEditing(plan.adSets.length)
    }
    if (next === 'sets' || next === 'campaigns') { setQuery(''); setFilter(''); setSetStatus(''); setFilterStart(''); setFilterEnd('') }
    setStage(next)
  }
  function newCampaign() {
    setPlan(freshPlan()); setAdSet(freshSet()); setActiveChannel('Digital'); setEditing(null); setId(null); setLocalBrand('')
    setAfterDetails('setup'); setError(''); setNotice(''); setStage('details')
  }
  function openSet(index: number | null) {
    if (index === null && plan.adSets.length >= 25) { setError('A campaign can contain up to 25 ad sets.'); return }
    const a = index === null ? freshSet(plan.adSets.length + 1) : plan.adSets[index]
    setAdSet(a); setActiveChannel(a.channel); setEditing(index); go('setup')
  }
  function openSaved(row: Saved) {
    setPlan(row.plan); setId(row.id); setEditing(null)
    setLocalBrand('')
    setAfterDetails(row.plan.adSets.length ? 'sets' : 'setup')
    go(row.status === 'ready' ? 'completed' : 'details')
  }
  function openModal(name: ModalName) { setDialogError(''); setModal(name) }
  function closeModal() {
    if (dialog.current?.open) dialog.current.close()
    brandReturnFocus.current?.focus({ preventScroll: true })
    brandReturnFocus.current = null
    setModal(null); setDialogError('')
  }
  async function onCreateBrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setDialogError(''); setBusy(true)
    try {
      const result = await createBrand(new FormData(event.currentTarget).get('brand'))
      if (!result.name) { setDialogError(result.error || 'Could not save this brand.'); return }
      const name = result.name
      setBrands(items => items.includes(name) ? items : [...items, name])
      setLocalBrand(name)
      setPlan(p => ({ ...p, brand: name }))
      closeModal()
    } catch { setDialogError('Could not save this brand in your browser. Please try again.') }
    finally { setBusy(false) }
  }
  async function persist(finalize: boolean) {
    if (creativeUploading) { setError('Wait for your creative to finish saving.'); return }
    setError(''); setNotice('')
    const next = merge()
    setBusy(true)
    try {
      const result = await saveCampaign(next, id, finalize)
      if (result.error) { setError(result.error); return }
      if (!result.id) return
      setId(result.id)
      setSaved(rows => [{ id: result.id!, status: finalize ? 'ready' : 'draft', plan: next, updatedAt: new Date().toISOString() }, ...rows.filter(row => row.id !== result.id)])
      if (finalize) { setPlan(next); setStage('completed') }
      else setNotice('Draft saved in this browser.')
    } catch { setError('Browser storage is unavailable. Your changes are still in this editor.') }
    finally { setBusy(false) }
  }
  function advance() {
    if (editor && !adSet.name.trim()) { setError('Enter an ad set name to continue.'); return }
    if (stage === 'details') {
      go(afterDetails)
    } else if (stage === 'setup') {
      if (!plan.brand.trim()) { setError('Select or create a brand to continue.'); return }
      const message = campaignSetupError(plan)
      if (message) { setError(message); return }
      const incomplete = configs.find(c => !setupValid(c))
      if (incomplete) {
        setActiveChannel(incomplete.channel)
        setError(`${incomplete.channel}: ${formatSelections(incomplete).length ? `Choose at least one option under “Select specific ${outletLabels[incomplete.channel]}”, or use all eligible inventory.` : 'Choose at least one ad format.'}`)
        return
      }
      const invalid = configs.find(c => !validChannelBudget(c))
      if (invalid) {
        setActiveChannel(invalid.channel)
        setError(`${invalid.channel}: Leave the channel budget blank or enter a whole-rupee amount between ${money(minimumBudget(invalid))} and ${money(maxCampaignBudget)}.`)
        return
      }
      go('targeting')
    } else if (stage === 'targeting') {
      const incomplete = configs.find(c => !targetingValid(c))
      if (incomplete) {
        setActiveChannel(incomplete.channel)
        setError(incomplete.channel === 'TV' ? 'TV: Select an available time band.' : `${incomplete.channel}: Select at least one ${incomplete.channel === 'Digital' ? 'platform' : 'edition'}.`)
        return
      }
      go('creative')
    } else if (stage === 'creative') {
      const incomplete = configs.find(c => !creativeValid(c))
      if (incomplete) {
        setActiveChannel(incomplete.channel)
        setError(`${incomplete.channel}: ${incomplete.channel === 'Digital' ? 'Enter a title and valid landing URL.' : 'Enter a creative title.'}`)
        return
      }
      if (!complete(adSet)) { setError('Complete setup and targeting for every selected channel.'); return }
      go('sets')
    }
  }
  function download(content: string, filename: string, type = 'text/plain') {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  function downloadPlan() {
    download(['Network18 media plan', `Brand: ${plan.brand || 'Not set'}`, `Objective: ${plan.objective}`,
      `Campaign schedule: ${days(plan) ? `${plan.start} to ${plan.end} (${durationLabel(plan)})` : 'Not set'}`, '',
      ...plan.adSets.flatMap(a => channelConfigs(a).map(c => `${a.name} | ${c.channel} | ${inventorySummary(c)} | ${formatSummary(c) || 'No formats selected'} | Channel budget: ${c.allocatedBudget == null ? 'Not set' : money(c.allocatedBudget)} | Targeting: ${targetingSummary(c)}${creativeTypeSummary(c) ? ` | Ad types: ${creativeTypeSummary(c)}` : ''}${creativePlatformSummary(c) ? ` | Platform creatives: ${creativePlatformSummary(c)}` : ''}${c.channel === 'Digital' ? ` | Creative details: ${creativeAssignments(c).map(row => [row.format, row.adType, row.title || 'Not set', row.cta].filter(Boolean).join(' · ')).join('; ')}` : ''}`)),
      '', 'Planning estimates only. Inventory, rates, and payment are not confirmed.'].join('\n'), 'network18-campaign-plan.txt')
  }
  const filteredSets = plan.adSets.map((a, i) => ({ a, i })).filter(({ a }) => (!filter || channelConfigs(a).flatMap(formatSelections).some(item => item.format === filter)) && (!setStatus || (complete(a) ? 'Ready' : 'Incomplete') === setStatus) && (!filterStart || !!plan.end && plan.end >= filterStart) && (!filterEnd || !!plan.start && plan.start <= filterEnd) && a.name.toLowerCase().includes(query.toLowerCase()))
  const editingCampaign = stage !== 'campaigns' && stage !== 'completed'
  const brandOptions = [...new Set([...brands, ...saved.map(row => row.plan.brand), localBrand, plan.brand].filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const brandField = <Field label="Brand name" required>
    <Select
      options={brandOptions}
      value={plan.brand}
      change={brand => { setPlan(p => ({ ...p, brand })); setError('') }}
      placeholder="Select a brand"
      emptyMessage="No saved brands yet"
      action={{ label: 'Create a brand', run: () => {
        brandReturnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
        openModal('brand')
      } }}
    />
  </Field>
  return <div data-campaign-editor={editingCampaign ? '' : undefined} className={`bg-canvas font-sans text-ink ${editingCampaign ? 'flex h-dvh flex-col overflow-hidden' : 'min-h-dvh'}`}>
    {editingCampaign ? <CampaignHeader name={plan.name} saved={id !== null} onNameChange={name => setPlan(p => p.name === name ? p : { ...p, name })} adSet={editor ? { name: adSet.name, onNameChange: name => setAdSet(a => ({ ...a, name })) } : undefined} onClose={() => openModal('exit')} /> : <header className="flex min-h-[62px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-4 sm:px-7">
      <Brand />
      <div className="flex items-center gap-1 sm:gap-3">
        <button className={`${quiet} px-2 sm:px-3`} onClick={() => { go('campaigns'); void loadWorkspace() }}><Icon name="list" size={17} /><span className="hidden sm:inline">My campaigns</span><span className="sr-only sm:hidden">My campaigns</span></button>
        <button className={`${quiet} px-2 sm:px-3`} onClick={() => openModal('help')}><Icon name="help" size={18} /> <span>Help</span></button>
        <span className="hidden text-xs text-muted sm:inline">Saved on this device</span>
      </div>
    </header>}

    <div className={editingCampaign ? 'grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[218px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[234px_minmax(0,1fr)]' : ''}>
      {editingCampaign && <Stepper stage={stage} plan={plan} unlocked={unlocked} go={go} />}
      <div className={`flex min-h-0 min-w-0 flex-col ${editingCampaign ? 'overflow-hidden' : ''}`}>
        <main ref={content} className={`mx-auto min-h-0 w-full max-w-[1540px] flex-1 px-4 pt-5 pb-6 sm:px-6 lg:px-7 lg:pt-6 ${editingCampaign ? 'overflow-y-auto overscroll-contain' : ''}`}>
          {(error || notice) && <div role={error ? 'alert' : 'status'} className={`mb-4 rounded-lg border px-4 py-3 text-sm ${error ? 'border-rose-200 bg-rose-50 text-rose-900' : 'border-emerald-200 bg-emerald-50 text-emerald-900'}`}>{error || notice}</div>}

          {stage === 'details' && <div className={splitLayout}>
            <section className={`${panel} min-w-0`}>
              <CardHeading title={stepNames.details} icon="megaphone" pageHeadingRef={heading} />
              <div className="grid gap-5 p-5 sm:p-6">
                <div className="max-w-sm">{brandField}</div>
                <ObjectiveChoices value={plan.objective} change={objective => setPlan(p => ({ ...p, objective }))} />
              </div>
            </section>
            <PlacementPreview />
          </div>}

          {showBusiness && stage === 'review' && <BusinessConfirmation brand={plan.brand} back={() => setShowBusiness(false)} />}
          {(editor || (stage === 'review' && !showBusiness)) && <div className={`${splitLayout} items-start`}>
            <div className="min-w-0">
              {stage === 'setup' && <section className={panel}>
                <CardHeading title={pageTitles.setup} icon="tune" pageHeadingRef={heading} />
                <div className="space-y-4 px-5 py-4 sm:px-6">
                  <CampaignRangeField value={plan} invalid={!!error && error === campaignSetupError(plan)} change={range => { setPlan(p => ({ ...p, ...range })); setError('') }} />
                  <fieldset className="border-t border-line pt-3.5"><legend className="sr-only">Advertising channel</legend>
                    <div aria-hidden="true" className="text-sm font-bold">Advertising channel <span className="text-[#b91c32]">*</span></div>
                    <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                      {channels.map(channel => <Choice key={channel} name={channel} {...inventory[channel]} multiple active={configs.some(c => c.channel === channel)} disabled={configs.length === 1 && ad.channel === channel} onClick={() => toggleChannel(channel)} />)}
                    </div>
                  </fieldset>
                  {renderChannel((config, update) => {
                    const opts = inventory[config.channel]
                    const selections = formatSelections(config)
                    return <>
                      <fieldset className="min-w-0"><legend className="text-sm font-bold">Ad formats <span className="text-rose-700">*</span></legend>
                        <p className="mt-1 text-sm text-muted">Select one or more formats for {config.channel}.</p>
                        <div className="mt-2.5 grid gap-4 @min-[31rem]:grid-cols-2">{opts.formats.map(format => {
                          const active = selections.some(selection => selection.format === format.name)
                          return <FormatCard key={format.name} format={format} channel={config.channel} active={active}
                            select={() => update(packFormats(active
                              ? selections.filter(selection => selection.format !== format.name)
                              : [...selections, { format: format.name, placement: '' }]))} />
                        })}</div>
                      </fieldset>
                      <ChannelInventory config={config} update={update} />
                      <div className="max-w-sm">
                        <BudgetField label={`${config.channel} budget (optional)`} value={config.allocatedBudget ?? undefined} change={allocatedBudget => update({ allocatedBudget: allocatedBudget ?? null })} hint={`Minimum ${money(minimumBudget(config))} if entered`} />
                      </div>
                    </>
                  })}
                </div>
              </section>}

              {stage === 'targeting' && <section className={panel}>
                <CardHeading title={pageTitles.targeting} icon="audience" pageHeadingRef={heading} />
                <div className="space-y-6 p-5 sm:p-6">
                  {renderChannel((config, update) => <div className="grid min-w-0 max-w-lg gap-6">
                    {config.channel !== 'TV' && <fieldset className="min-w-0"><legend className="text-sm font-semibold">{config.channel === 'Digital' ? 'Platform' : 'Edition'} <span className="text-rose-700">*</span></legend>
                      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">{inventory[config.channel].platforms.map(platform => <label key={platform} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="size-4 shrink-0 accent-action" checked={config.platforms.includes(platform)} onChange={e => update({ platforms: e.target.checked ? [...config.platforms, platform] : config.platforms.filter(x => x !== platform) })} />{platform}</label>)}</div>
                    </fieldset>}
                    {config.channel === 'TV' && <Field label="Time Band"><Select options={timeBands} value={config.timeBand || 'All Day'} change={timeBand => update({ timeBand: timeBands.find(value => value === timeBand) ?? 'All Day' })} /></Field>}
                    {config.channel === 'Publishing' && <Field label="Placement"><Select options={publishingPlacements} value={config.publishingPlacement || 'Any Available'} change={publishingPlacement => update({ publishingPlacement: publishingPlacements.find(value => value === publishingPlacement) ?? 'Any Available' })} /></Field>}
                    {config.channel !== 'TV' && <Field label="State / region"><Select multiple options={selectedRegions(config).includes('Delhi NCR') ? ['Delhi NCR', ...states] : states} value={selectedRegions(config)} placeholder="All regions" change={regions => update({ regions })} /></Field>}
                  </div>)}
                </div>
              </section>}

              {stage === 'creative' && <section className={panel}>
                <CardHeading title={pageTitles.creative} icon="image" pageHeadingRef={heading} />
                <div className="grid gap-5 p-5 sm:p-6">
                  {renderChannel((config, update) => <>
                    <div className="grid gap-2 text-sm">
                      <h2 className="font-semibold">Ad formats</h2>
                      <p className="rounded-lg border border-line bg-canvas px-3 py-2.5 text-muted">{formatSummary(config) || 'Choose ad formats in Setup'}</p>
                    </div>
                    {config.channel === 'Digital'
                      ? <DigitalCreatives config={config} disabled={busy || creativeUploading} change={creativeAssignments => update({ creativeAssignments })} uploading={setCreativeUploading} />
                      : <ChannelCreatives key={config.channel} config={config} disabled={busy || creativeUploading} change={creativeAssignments => update({ creativeAssignments })} uploading={setCreativeUploading} />}
                    {config.channel === 'Digital' ? <>
                      <Field label="Landing URL" required><input type="url" className={field} maxLength={500} placeholder="https://example.com" value={config.url} onChange={e => update({ url: e.target.value })} /></Field>
                    </> : <p className="rounded-lg border border-line bg-canvas p-3 text-sm leading-6 text-muted">Keep your artwork or broadcast file with this plan using Ad creative. The preview illustrates placement; confirm final specifications before booking.</p>}
                  </>)}
                </div>
              </section>}

              {stage === 'review' && <div className="grid gap-5">
                <section className={panel}>
                  <CardHeading title={pageTitles.review} icon="list" pageHeadingRef={heading}><button className={secondary} onClick={downloadPlan}><Icon name="download" size={17} /> Download plan</button></CardHeading>
                  <div className="p-5 sm:p-6"><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-bold">Campaign details</h2><p className="mt-1 text-sm text-muted">Review your campaign before saving a copy in this browser.</p></div><button className={quiet} onClick={() => go('details')}>Edit details</button></div>
                    <dl className="grid gap-4 rounded-lg border border-line bg-canvas p-4 text-sm sm:grid-cols-2 xl:grid-cols-3">
                      <div><dt className="text-muted">Campaign name</dt><dd className="mt-1 font-semibold wrap-break-word">{plan.name || 'Not set'}</dd></div>
                      <div><dt className="text-muted">Brand</dt><dd className="mt-1 font-semibold wrap-break-word">{plan.brand || 'Not set'}</dd></div>
                      <div><dt className="text-muted">Objective</dt><dd className="mt-1 font-semibold">{plan.objective || 'Not set'}</dd></div>
                      <div><dt className="text-muted">Campaign duration</dt><dd className="mt-1 font-semibold">{days(plan) ? rangeText(plan) : 'Not set'}</dd></div>
                      <div><dt className="text-muted">Ad sets</dt><dd className="mt-1 font-semibold">{plan.adSets.length}</dd></div>
                    </dl>
                  </div>
                </section>
                <section className={panel}>
                  <CardHeading title={`Ad sets (${plan.adSets.length})`} icon="tune"><button className={quiet} onClick={() => go('sets')}>Edit ad sets</button></CardHeading>
                  <div className="grid gap-4 p-5 sm:p-6">{plan.adSets.map((a, i) => <details open key={i} className="overflow-hidden rounded-lg border border-line">
                    <summary className="cursor-pointer bg-canvas px-4 py-4 text-sm font-bold">{a.name || 'Untitled ad set'} <span className="ml-2 font-normal text-muted">· {channelConfigs(a).map(c => c.channel).join(', ')}</span></summary>
                    <div className="divide-y divide-line">{channelConfigs(a).map(c => <section key={c.channel} className="p-4"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-action">{c.channel}</h3><span className="rounded-full bg-[#edf4ff] px-3 py-1 text-xs font-semibold text-action">{c.allocatedBudget == null ? 'Budget not set' : money(c.allocatedBudget)}</span></div>
                      <dl className="grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-muted">Inventory</dt><dd className="mt-1 font-medium">{inventorySummary(c)}</dd></div><div><dt className="text-muted">Ad formats</dt><dd className="mt-1 font-medium">{formatSummary(c) || 'Not set'}</dd></div><div className="sm:col-span-2"><dt className="text-muted">Targeting</dt><dd className="mt-1 font-medium">{targetingSummary(c)}</dd></div>{c.channel === 'Digital' && <div className="sm:col-span-2"><dt className="text-muted">Platform creatives</dt><dd className="mt-1 font-medium">{creativePlatformSummary(c) || 'Not added'}</dd></div>}</dl>
                      <div className="mt-4 rounded-lg border border-line"><div className="border-b border-line bg-canvas px-3 py-2 text-sm font-semibold">Creatives</div><div className="divide-y divide-line">{creativeAssignments(c).map((row, index) => <div key={row.id} className="flex flex-wrap items-start justify-between gap-2 px-3 py-3 text-sm"><div><p className="font-semibold">{row.title || `Creative ${index + 1}`}</p><p className="mt-1 text-muted">{[row.format, row.adType, row.cta].filter(Boolean).join(' · ') || 'Details not set'}</p></div><span className="text-muted">{row.adCreative || row.platformCreatives?.some(file => file.adCreative) ? 'Creative attached' : 'No file attached'}</span></div>)}</div></div>
                      {c.channel === 'Digital' && c.url && <p className="mt-3 break-all text-sm text-muted">Landing URL: <span className="text-ink">{c.url}</span></p>}
                    </section>)}</div>
                  </details>)}</div>
                </section>
              </div>}
            </div>

            {stage === 'creative' ? <section className={panel}>
              <CardHeading title={configs.length > 1 ? `${ad.channel} ad preview` : 'Ad preview'} icon="image" />
              <div className="p-5">
                <div className="overflow-hidden rounded-xl border border-[#cbd9ed] bg-[#f3f7ff]">
                  <div className="border-b border-line bg-white px-3 py-3 text-sm font-bold">{inventorySelection(ad).mode === 'specific' ? inventorySelection(ad).properties[0] ?? 'Network18' : 'Network18'} <span className="float-right rounded bg-slate-100 px-1.5 text-xs text-muted">Ad</span></div>
                  <div className="relative grid aspect-video place-items-center overflow-hidden bg-[#172d56]">
                    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><circle cx="235" cy="22" r="118" fill="#25467a"/><circle cx="268" cy="122" r="107" fill="#315994"/><path d="M0 156 92 70l74 55 52-41 102 96H0Z" fill="#153565"/><circle cx="97" cy="48" r="17" fill="#91b3ea"/></svg>
                    <Icon name={formatSelections(ad).length === 1 ? selectedFormats(ad)[0]?.icon ?? 'image' : 'image'} size={33} className="relative text-white" />
                  </div>
                  <div className="px-3 py-3"><p className="break-words text-sm font-bold">{creativeAssignments(ad)[0]?.title || 'Your ad title'}</p>{ad.channel === 'Digital' && creativeAssignments(ad)[0]?.cta && <p className="mt-1 text-sm font-semibold text-action">{creativeAssignments(ad)[0]?.cta}</p>}</div>
                </div>
                <button className={`${secondary} mt-4 w-full`} onClick={() => openModal('specs')}><Icon name="info" size={17} /> Creative specs</button>
              </div>
            </section> : <div className="min-w-0">
              <Estimator ad={ad} plan={plan} sets={previewSets} edit={() => stage === 'review' ? openSet(0) : go('setup')} stage={stage} open={() => openModal('estimate')} />
              {stage === 'review' && <section className={`${panel} mt-4 p-5`}><h2 className="font-bold">Billing summary</h2><div className="mt-4 grid gap-3 text-sm">{channels.map(channel => { const budgets = plan.adSets.flatMap(channelConfigs).filter(c => c.channel === channel && c.allocatedBudget != null); return budgets.length ? <div key={channel} className="flex justify-between gap-3"><span className="text-muted">{channel}</span><span className="font-semibold">{money(budgets.reduce((sum, c) => sum + (c.allocatedBudget ?? 0), 0))}</span></div> : null })}{plan.adSets.flatMap(channelConfigs).some(c => c.allocatedBudget != null) ? <div className="flex justify-between gap-3 border-t border-line pt-3 font-bold"><span>Total budget</span><span>{money(plan.adSets.flatMap(channelConfigs).reduce((sum, c) => sum + (c.allocatedBudget ?? 0), 0))}</span></div> : <p className="text-muted">No channel budgets have been entered.</p>}</div><p className="mt-3 text-xs leading-5 text-muted">Budgets are planning amounts and do not include confirmed charges.</p><button type="button" className={`${secondary} mt-4 w-full`} onClick={() => { setShowBusiness(true); content.current?.scrollTo(0, 0) }}>Business confirmation <Icon name="arrow" size={16} /></button></section>}
            </div>}
          </div>}

          {stage === 'sets' && <section className={panel}>
            <CardHeading title="All ad sets" icon="tune" pageHeadingRef={heading}><button className={primary} onClick={() => openSet(null)}><Icon name="plus" size={17} /> New ad set</button></CardHeading>
            <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 xl:grid-cols-[160px_1fr_180px_1fr] sm:px-6">
              <Select label="Ad set status" options={['Ready', 'Incomplete']} placeholder="All statuses" value={setStatus} change={setSetStatus} />
              <div className="flex min-w-0 items-center gap-2"><input className={field} type="date" aria-label="Filter start date" value={filterStart} onChange={e => setFilterStart(e.target.value)} /><span className="text-muted">→</span><input className={field} type="date" aria-label="Filter end date" value={filterEnd} onChange={e => setFilterEnd(e.target.value)} /></div>
              <Select label="Placement filter" options={[...new Set(plan.adSets.flatMap(a => channelConfigs(a).flatMap(formatSelections).map(item => item.format)))]} placeholder="All placements" value={filter} change={setFilter} />
              <input className={field} type="search" aria-label="Search ad sets" placeholder="Search by ad set name" value={query} onChange={e => setQuery(e.target.value)} />
            </div>
            {plan.adSets.length === 0 ? <div className="grid justify-items-center gap-3 p-10 text-center"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#edf4ff] text-action"><Icon name="list" size={27} /></span><h3 className="font-bold">Create your first ad set</h3><p className="text-sm text-muted">Choose one or more channels to start planning.</p><button className={primary} onClick={() => openSet(null)}><Icon name="plus" size={17} /> New ad set</button></div> : <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm"><thead className="bg-canvas text-ink"><tr>{['Ad set ID', 'Ad set name', 'Created on', 'Placement', 'Duration', 'Budget', 'Ads', 'Status', 'Actions'].map(label => <th key={label} scope="col" className="whitespace-nowrap px-4 py-4 font-semibold">{label}</th>)}</tr></thead><tbody className="divide-y divide-line border-t border-line">{filteredSets.map(({ a, i }) => {
                const configs = channelConfigs(a)
                const budgets = configs.flatMap(c => c.allocatedBudget == null ? [] : [c.allocatedBudget])
                const ads = configs.flatMap(creativeAssignments).filter(row => row.adCreative || row.platformCreatives?.some(file => file.adCreative)).length
                return <tr key={i} className="align-middle"><td className="px-4 py-4 text-muted">—</td><td className="px-4 py-4 font-semibold">{a.name || 'Untitled ad set'}</td><td className="px-4 py-4 text-muted">—</td><td className="px-4 py-4">{configs.flatMap(formatSelections).map(item => item.format).join(', ') || '—'}</td><td className="whitespace-nowrap px-4 py-4">{days(plan) ? rangeText(plan) : '—'}</td><td className="whitespace-nowrap px-4 py-4">{budgets.length ? money(budgets.reduce((sum, value) => sum + value, 0)) : '—'}</td><td className="px-4 py-4">{ads}</td><td className="px-4 py-4">{complete(a) ? 'Ready' : 'Incomplete'}</td><td className="px-4 py-4"><div className="flex gap-1"><button className={quiet} onClick={() => openSet(i)}>Edit</button><button className={`${quiet} w-11 px-0`} aria-label={`Remove ${a.name}`} onClick={() => { setPlan(p => ({ ...p, adSets: p.adSets.filter((_, j) => j !== i) })); setNotice('Ad set removed from this plan. Save the draft to keep this change.') }}><Icon name="trash" size={17} /></button></div></td></tr>
              })}</tbody></table>{!filteredSets.length && <p className="p-6 text-sm text-muted">No ad sets match the filters.</p>}</div>}
          </section>}

          {stage === 'campaigns' && <section className={panel}>
            <CardHeading title={pageTitles.campaigns} icon="list" pageHeadingRef={heading}><button className={primary} onClick={newCampaign}><Icon name="plus" size={17} /> New campaign</button></CardHeading>
            <p className="border-b border-line px-5 py-3 text-sm text-muted sm:px-6">Campaigns and creative files are saved in this browser only. Download your plan to share it.</p>
            <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-[1fr_190px] sm:px-6"><input className={field} type="search" aria-label="Search campaigns" placeholder="Search campaigns" value={query} onChange={e => setQuery(e.target.value)} /><Select label="Campaign status" options={['Draft', 'Ready']} placeholder="All statuses" value={filter} change={setFilter} /></div>
            <div className="divide-y divide-line">{saved.filter(row => (!filter || row.status === filter.toLowerCase()) && `${row.plan.brand} ${row.plan.name} ${row.id}`.toLowerCase().includes(query.toLowerCase())).map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 p-5">
              <div><h3 className="break-words font-bold">{row.plan.name}</h3><p className="mt-1 text-sm text-muted">{row.plan.brand || 'No brand selected'} · {row.plan.adSets.length} ad sets · {row.status === 'draft' ? 'Draft' : 'Ready'}</p></div><button className={secondary} onClick={() => openSaved(row)}>{row.status === 'draft' ? 'Edit draft' : 'View plan'}</button>
            </div>)}</div>
            {!saved.some(row => (!filter || row.status === filter.toLowerCase()) && `${row.plan.brand} ${row.plan.name} ${row.id}`.toLowerCase().includes(query.toLowerCase())) && <p className="p-6 text-sm text-muted">{saved.length ? 'No campaigns match the filters.' : 'No campaigns yet. Create a campaign and save a draft to see it here.'}</p>}
          </section>}

          {stage === 'completed' && <section className={`${panel} max-w-2xl`}>
            <CardHeading title={pageTitles.completed} icon="check" pageHeadingRef={heading} />
            <div className="p-6">
              {plan.brand && <p className="mb-2 text-sm leading-6"><span className="text-muted">Brand:</span> {plan.brand}</p>}
              <p className="text-sm leading-6 text-muted">Your plan is saved in this browser. Download a copy to share with your team.</p>
              <div className="mt-5 flex flex-wrap gap-2"><button className={primary} onClick={() => go('campaigns')}>My campaigns</button><button className={secondary} onClick={() => { setAfterDetails('sets'); go('details') }}>Edit plan</button><button className={secondary} onClick={downloadPlan}><Icon name="download" size={17} /> Download plan</button></div>
            </div>
          </section>}
        </main>

        {editingCampaign && !showBusiness && <footer className="z-10 shrink-0 border-t border-line bg-white px-4 py-2.5 sm:px-6 lg:px-7">
          <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              {stage !== 'details' && <button className={secondary} onClick={() => go(stage === 'targeting' ? 'setup' : stage === 'creative' ? 'targeting' : stage === 'sets' || (stage === 'setup' && !plan.adSets.length) ? 'details' : 'sets')}><Icon name="back" size={17} /> Back</button>}
              <button className={secondary} disabled={busy || creativeUploading} onClick={() => void persist(false)}><Icon name="save" size={16} /> Save as draft</button>
            </div>
            <div className="flex items-center gap-3">
              {stage === 'sets' ? <button disabled={!plan.adSets.length} className={primary} onClick={() => go('review')}>Review <Icon name="arrow" size={16} /></button>
                : stage === 'review' ? <button disabled={busy} className={primary} onClick={() => { const message = bookingError(plan); if (message) setError(message); else void persist(true) }}>Save plan</button>
                  : <button disabled={busy || creativeUploading} className={primary} onClick={advance}>{stage === 'creative' ? 'Save ad set' : 'Next'} <Icon name="arrow" size={16} /></button>}
            </div>
          </div>
        </footer>}
      </div>
    </div>

    <dialog ref={dialog} onClose={closeModal} onCancel={e => { e.preventDefault(); if (!busy) closeModal() }} aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-lg overflow-auto rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[#0e193a]/55">
      {modal && <div className="p-6">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div><Brand /><h2 id="dialog-title" className="mt-4 text-xl font-bold tracking-tight">{{ help: 'Campaign help', exit: 'Leave this campaign?', estimate: 'How estimates work', specs: 'Creative specifications', brand: 'Create a brand' }[modal]}</h2></div>
          <button disabled={busy} aria-label="Close dialog" className={`${quiet} w-11 px-0`} onClick={closeModal}><Icon name="close" /></button>
        </div>
        {modal === 'help' && <div className="space-y-3 text-sm leading-6 text-muted"><p><b className="text-ink">{stepNames.details}:</b> Set a brand and objective for the campaign.</p><p><b className="text-ink">{stepNames.sets}:</b> Set the campaign dates in Setup, choose your channels, and enter a budget for each if needed.</p><p><b className="text-ink">{stepNames.review}:</b> Save your plan in this browser and download a copy to share. Contact Network18 separately to confirm rates and availability.</p></div>}
        {modal === 'brand' && <form onSubmit={onCreateBrand} className="grid gap-4">
          <p className="text-sm leading-6 text-muted">Brands are saved in this browser for use in your campaigns.</p>
          <Field label="Brand name" required><input autoFocus required name="brand" maxLength={80} placeholder="Enter brand name" className={field} /></Field>
          {dialogError && <p role="alert" className="text-sm text-rose-800">{dialogError}</p>}
          <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} disabled={busy} onClick={closeModal}>Cancel</button><button className={primary} disabled={busy}>{busy ? 'Creating…' : 'Create brand'}</button></div>
        </form>}
        {modal === 'estimate' && <p className="text-sm leading-6 text-muted">Delivery estimates use each channel’s budget and indicative rates. With multiple formats, the estimate splits the budget evenly after allowing for one unit of each TV or Publishing format. Channels without a budget are excluded. Estimates are not quotes.</p>}
        {modal === 'specs' && <div className="space-y-3 text-sm leading-6 text-muted"><p><b className="text-ink">{ad.channel} creative:</b> Use a title of up to 24 characters. {ad.channel === 'Digital' ? 'Include a valid landing URL. A call to action is optional.' : 'Confirm final media sizes and file requirements before booking.'}</p><p>Ad formats: {formatSummary(ad) || 'Not selected'}.</p></div>}
        {modal === 'exit' && <><p className="text-sm leading-6 text-muted">Unsaved changes will be discarded. Save as a draft if you want to return to this plan later.</p><div className="mt-5 flex flex-wrap justify-end gap-2"><button className={secondary} onClick={closeModal}>Keep editing</button><button className={primary} onClick={() => { closeModal(); newCampaign(); go('campaigns') }}>Leave editor</button></div></>}

      </div>}
    </dialog>
  </div>
}
