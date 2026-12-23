'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { creativeAccept, creativeFileError, type CreativeAsset } from '@/lib/ad-creative'
import { getCreativeFile, localStorageError, saveCreativeFile } from '@/lib/local-workspace'

type Props = {
  value?: string | null
  disabled: boolean
  change: (value: string | null) => void
  uploading: (value: boolean) => void
  label?: string
}

export default function AdCreativeUpload({ value, disabled, change, uploading, label = 'Ad creative' }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [asset, setAsset] = useState<CreativeAsset | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!value) { setAsset(null); setLoading(false); return }
    if (asset?.id === value) { setLoading(false); return }
    let cancelled = false
    setLoading(true)
    void getCreativeFile(value).then(creative => {
      if (cancelled) { if (creative) URL.revokeObjectURL(creative.url); return }
      setAsset(creative)
      setError(creative ? '' : 'This creative is not saved in this browser. Please choose the file again.')
      setLoading(false)
    }).catch(error => { if (!cancelled) { setError(localStorageError(error)); setLoading(false) } })
    return () => { cancelled = true }
  }, [value])

  useEffect(() => () => { if (asset) URL.revokeObjectURL(asset.url) }, [asset])

  async function upload(file: File) {
    const validation = creativeFileError(file)
    if (validation) { setError(validation); return }
    setBusy(true); uploading(true); setError('')
    try {
      const creative = await saveCreativeFile(file)
      setAsset(creative)
      change(creative.id)
    } catch (error) { setError(localStorageError(error)) }
    finally { setBusy(false); uploading(false); if (input.current) input.current.value = '' }
  }

  return <fieldset className="grid min-w-0 gap-2 text-sm">
    <legend className="mb-2 font-semibold">{label} <span className="font-normal text-muted">(optional)</span></legend>
    {!value ? <input ref={input} id={id} aria-label={`Upload ${label.toLowerCase()}`} aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`} type="file" accept={creativeAccept} disabled={busy || disabled}
      className="min-h-11 w-full min-w-0 cursor-pointer rounded-lg border border-[#cfd9e5] bg-white text-sm text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:border-0 file:border-r file:border-line file:bg-canvas file:px-3 file:text-sm file:font-semibold file:text-ink disabled:cursor-not-allowed disabled:opacity-60"
      onChange={event => { const file = event.target.files?.[0]; if (file) void upload(file) }} /> : <div className="flex min-h-11 min-w-0 items-center gap-3 rounded-lg border border-[#cfd9e5] bg-white px-3">
      {asset ? <a href={asset.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-medium text-action underline underline-offset-4">{asset.filename || 'View creative'}</a> : <span className="min-w-0 flex-1 truncate text-muted">{loading ? 'Loading creative…' : 'Creative unavailable'}</span>}
      <button type="button" aria-label={label === 'Ad creative' ? 'Remove creative' : `Remove ${label.toLowerCase()}`} disabled={busy || disabled} className="flex h-9 w-9 shrink-0 items-center justify-center text-xl text-muted hover:text-ink disabled:opacity-50" onClick={() => { change(null); setAsset(null); setError('') }}>×</button>
    </div>}
    <p id={`${id}-hint`} className="text-xs leading-5 text-muted">JPG, PNG, WebP, GIF, MP4, or PDF · up to 20 MB. Saved in this browser only.</p>
    <p role="status" className="empty:hidden text-sm text-muted">{busy ? 'Saving creative…' : loading ? 'Loading creative…' : ''}</p>
    {error && <p id={`${id}-error`} role="alert" className="text-sm text-rose-800">{error}</p>}
  </fieldset>
}
