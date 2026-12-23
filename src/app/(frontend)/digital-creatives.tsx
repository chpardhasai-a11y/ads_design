'use client'

import { adTypeOptions, callsToAction, creativeAssignments, creativeForPlatform, type ChannelConfig, type CreativeAssignment } from '@/lib/booking'
import Select from './dropdown'
import AdCreativeUpload from './ad-creative-upload'

type Props = {
  config: ChannelConfig
  disabled: boolean
  change: (rows: CreativeAssignment[]) => void
  uploading: (value: boolean) => void
}

export default function DigitalCreatives({ config, disabled, change, uploading }: Props) {
  const rows = creativeAssignments(config)
  const options = adTypeOptions(config)
  const last = rows.at(-1)
  const canAdd = !!last && !!last.adType && config.platforms.some(platform => !!creativeForPlatform(last, platform)) && rows.length < options.length

  return <div className="grid min-w-0 gap-5">
    {rows.map((row, index) => <fieldset key={row.id} className="grid min-w-0 gap-4 rounded-lg border border-line p-4">
      <legend className="px-1 text-sm font-semibold">Creative {index + 1}</legend>
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="grid min-w-0 flex-1 gap-2">
          <span className="text-sm font-semibold">Ad type</span>
          <Select label="Ad type" options={options.filter(option => !rows.some(other => other.id !== row.id && other.adType === option))} value={row.adType}
            placeholder={options.length ? 'Select an ad type' : 'Choose ad formats in Setup'} disabled={disabled}
            change={adType => change(rows.map(other => other.id === row.id ? { ...other, adType } : other))} />
        </div>
        {rows.length > 1 && <button type="button" disabled={disabled} className="mt-7 min-h-11 rounded-lg px-2 text-sm font-medium text-muted underline underline-offset-4 hover:text-ink disabled:opacity-50" aria-label={`Remove creative section ${index + 1}`} onClick={() => change(rows.filter(other => other.id !== row.id))}>Remove ad type</button>}
      </div>
      <label className="grid gap-2 text-sm font-semibold">Creative title <span className="sr-only">(required)</span>
        <input className="min-h-11 w-full rounded-lg border border-[#cfd9e5] bg-white px-3 font-normal" maxLength={24} placeholder="Enter a title" value={row.title ?? ''} onChange={event => change(rows.map(other => other.id === row.id ? { ...other, title: event.target.value } : other))} />
        <span className="text-xs font-normal text-muted">{(row.title ?? '').length}/24 characters</span>
      </label>
      <div className="grid gap-2 text-sm font-semibold"><span>Call to action (optional)</span><Select label="Call to action" options={callsToAction} value={row.cta ?? ''} placeholder="None" change={cta => change(rows.map(other => other.id === row.id ? { ...other, cta } : other))} /></div>
      <div className="grid min-w-0 gap-5">
        {config.platforms.map(platform => <AdCreativeUpload key={platform}
          label={config.platforms.length > 1 ? `${platform} creative` : 'Ad creative'}
          value={creativeForPlatform(row, platform)} disabled={disabled}
          change={adCreative => change(rows.map(other => other.id === row.id ? {
            ...other,
            platformCreatives: [...(other.platformCreatives ?? []).filter(file => file.platform !== platform), { platform, adCreative }],
          } : other))} uploading={uploading} />)}
      </div>
    </fieldset>)}
    {canAdd && <button type="button" disabled={disabled} className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-lg border border-[#cfd9e5] bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50" onClick={() => change([...rows, { id: crypto.randomUUID(), adType: '', adCreative: null, title: '', cta: '' }])}>
      <span aria-hidden="true" className="text-lg leading-none">+</span> Add another ad type
    </button>}
  </div>
}
