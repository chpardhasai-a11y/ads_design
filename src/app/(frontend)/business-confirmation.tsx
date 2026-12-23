'use client'

import { useState } from 'react'

const inputClass = 'min-h-11 w-full rounded-lg border border-[#cfd9e5] bg-white px-3 text-sm text-ink outline-none focus:border-action'

function DocumentUpload({ label, accept, limit, hint, required }: { label: string; accept: string; limit: number; hint: string; required?: boolean }) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const types = accept.split(',')
  return <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
    <span className="pt-2 text-sm font-semibold">{label}{required && <span className="text-rose-700"> *</span>}</span>
    <div className="grid gap-2">
      {file ? <div className="flex min-h-11 items-center gap-3 rounded-lg border border-line px-3 text-sm"><span className="min-w-0 flex-1 truncate">{file.name}</span><button type="button" aria-label={`Remove ${label}`} onClick={() => setFile(null)} className="h-10 w-10 text-xl text-muted">×</button></div> : <label className="grid min-h-28 cursor-pointer place-content-center gap-1 rounded-lg border border-dashed border-[#cfd9e5] bg-canvas text-center text-sm font-semibold text-ink hover:bg-[#edf4ff]"><span className="text-xl">+</span><span>Upload</span><input type="file" className="sr-only" aria-label={`Upload ${label}`} accept={accept} onChange={event => { const next = event.target.files?.[0]; event.target.value = ''; if (!next) return; const ext = `.${next.name.split('.').pop()?.toLowerCase()}`; if (!types.includes(ext)) { setError('Choose a supported file type.'); return } if (next.size > limit) { setError('This file exceeds the maximum size.'); return } setError(''); setFile(next) }} /></label>}
      <p className="text-xs leading-5 text-muted">{hint}</p>{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    </div>
  </div>
}

export default function BusinessConfirmation({ brand, back }: { brand: string; back: () => void }) {
  return <section className="max-w-4xl rounded-xl border border-line bg-white shadow-[0_2px_4px_#17243a05]">
    <div className="border-b border-line px-5 py-5 sm:px-6"><h1 tabIndex={-1} className="text-lg font-bold">Business confirmation</h1><p className="mt-1 text-sm text-muted">Enter your business details for verification.</p></div>
    <div className="grid max-w-2xl gap-6 p-5 sm:p-6">
      <p className="rounded-lg bg-[#edf4ff] p-3 text-sm text-muted">This preview does not save or submit business details. Information entered here is cleared when you leave this screen.</p>
      <label className="grid gap-2 text-sm sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-5"><span className="font-semibold">Advertiser name <span className="text-rose-700">*</span></span><input className={inputClass} defaultValue={brand} placeholder="Enter advertiser name" /></label>
      <DocumentUpload label="Advertiser logo" accept=".jpeg,.jpg,.png" limit={50 * 1024} hint="JPEG or PNG · up to 50 KB" />
      <label className="grid gap-2 text-sm sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-5"><span className="font-semibold">GST number <span className="text-rose-700">*</span></span><input className={inputClass} placeholder="Enter GST" /></label>
      <DocumentUpload label="GST certificate" accept=".pdf" limit={5 * 1024 * 1024} hint="PDF · up to 5 MB" required />
      <label className="grid gap-2 text-sm sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-5"><span className="font-semibold">PAN <span className="text-rose-700">*</span></span><input className={inputClass} placeholder="Enter PAN number" /></label>
      <DocumentUpload label="PAN card" accept=".pdf,.jpeg,.jpg,.png" limit={5 * 1024 * 1024} hint="PDF, JPEG or PNG · up to 5 MB" required />
      <label className="grid gap-2 text-sm sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-5"><span className="font-semibold">CIN <span className="font-normal text-muted">(optional)</span></span><input className={inputClass} placeholder="Enter CIN number" /></label>
      <div className="flex flex-wrap gap-3 sm:pl-[200px]"><button type="button" onClick={back} className="min-h-11 rounded-lg border border-[#cfd9e5] px-4 text-sm font-semibold">Back to review</button><button type="button" disabled className="min-h-11 cursor-not-allowed rounded-lg bg-[#e8edf3] px-4 text-sm font-semibold text-muted">Submit for verification</button></div>
      <p className="text-xs text-muted sm:pl-[200px]">Verification is not available in this preview.</p>
    </div>
  </section>
}
