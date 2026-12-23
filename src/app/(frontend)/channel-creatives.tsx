'use client'

import { creativeAssignments, formatSelections, type ChannelConfig, type CreativeAssignment } from '@/lib/booking'
import AdCreativeUpload from './ad-creative-upload'
import Select from './dropdown'

export default function ChannelCreatives({ config, disabled, change, uploading }: { config: ChannelConfig; disabled: boolean; change: (rows: CreativeAssignment[]) => void; uploading: (value: boolean) => void }) {
  const rows = creativeAssignments(config)
  const formats = formatSelections(config).map(item => item.format)
  return <div className="grid gap-5">
    {rows.map((row, index) => <fieldset key={row.id} className="grid min-w-0 gap-4 rounded-lg border border-line p-4">
      <legend className="px-1 text-sm font-semibold">Creative {index + 1}</legend>
      {rows.length > 1 && <button type="button" disabled={disabled} className="justify-self-end text-sm text-action underline" onClick={() => change(rows.filter(item => item.id !== row.id))}>Remove creative section</button>}
      {config.channel === 'TV' && <div className="grid gap-2 text-sm font-semibold"><span>Ad format <span className="text-rose-700">*</span></span><Select label="Ad format" options={formats} value={row.format ?? ''} placeholder="Select an ad format" disabled={disabled} change={format => change(rows.map(item => item.id === row.id ? { ...item, format } : item))} /></div>}
      <label className="grid gap-2 text-sm font-semibold">Creative title <span className="sr-only">(required)</span><input className="min-h-11 w-full rounded-lg border border-[#cfd9e5] bg-white px-3 font-normal" maxLength={24} placeholder="Enter a title" value={row.title ?? ''} onChange={event => change(rows.map(item => item.id === row.id ? { ...item, title: event.target.value } : item))} /><span className="text-xs font-normal text-muted">{(row.title ?? '').length}/24 characters</span></label>
      <AdCreativeUpload value={row.adCreative} disabled={disabled} change={adCreative => change(rows.map(item => item.id === row.id ? { ...item, adCreative } : item))} uploading={uploading} />
    </fieldset>)}
    {rows.at(-1)?.adCreative && (config.channel !== 'TV' || rows.at(-1)?.format) && rows.length < 50 && <button type="button" disabled={disabled} className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-lg border border-[#cfd9e5] bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-50" onClick={() => change([...rows, { id: crypto.randomUUID(), adType: '', adCreative: null, format: config.channel === 'TV' && formats.length === 1 ? formats[0] : '', title: '' }])}><span aria-hidden="true" className="text-lg">+</span> Add another creative</button>}
  </div>
}
