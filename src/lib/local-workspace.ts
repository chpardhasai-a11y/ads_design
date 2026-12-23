import { bookingError, cleanPlan, creativeFileIds, type Plan } from './booking'
import { creativeBytesMatch, creativeFileError, type CreativeAsset } from './ad-creative'

export type SavedCampaign = { id: string; status: 'draft' | 'ready'; plan: Plan; updatedAt: string }
type Brand = { id: string; name: string }
type StoredCreative = Omit<CreativeAsset, 'url'> & { blob: Blob }
const databaseName = 'network18-ads-local-v1'
let databasePromise: Promise<IDBDatabase> | undefined

function openDatabase(): Promise<IDBDatabase> {
  if (databasePromise) return databasePromise
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('Browser storage is unavailable. Enable site storage to save your work.'))
  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    let blocked = false
    request.onupgradeneeded = () => {
      for (const name of ['campaigns', 'brands', 'creatives']) request.result.createObjectStore(name, { keyPath: 'id' })
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => { blocked = true; reject(new Error('Close other campaign-builder tabs and try again.')) }
    request.onsuccess = () => {
      if (blocked) { request.result.close(); return }
      request.result.onversionchange = () => { request.result.close(); databasePromise = undefined }
      resolve(request.result)
    }
  })
  void databasePromise.catch(() => { databasePromise = undefined })
  return databasePromise
}

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function transaction<T>(stores: string[], mode: IDBTransactionMode, operation: (transaction: IDBTransaction) => Promise<T>): Promise<T> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = database.transaction(stores, mode)
    let value: T
    tx.oncomplete = () => resolve(value)
    tx.onabort = () => reject(tx.error || new Error('Browser storage could not save your changes.'))
    tx.onerror = () => reject(tx.error)
    void operation(tx).then(output => { value = output }).catch(error => {
      try { tx.abort() } catch { /* The transaction may have already aborted. */ }
      reject(error)
    })
  })
}

export function localStorageError(error: unknown): string {
  if (error instanceof Error && error.name === 'QuotaExceededError') return 'This browser is out of storage. Try a smaller creative or free up space.'
  if (error instanceof Error && ['SecurityError', 'InvalidStateError', 'UnknownError'].includes(error.name)) return 'Browser storage is blocked. Enable site storage or use a regular browser window.'
  return error instanceof Error ? error.message : 'Browser storage is unavailable. Your changes remain in this editor.'
}

export async function workspace(): Promise<{ campaigns: SavedCampaign[]; brands: string[]; error?: string }> {
  try {
    return await transaction(['campaigns', 'brands'], 'readonly', async tx => {
      const [campaigns, brands] = await Promise.all([
        result<SavedCampaign[]>(tx.objectStore('campaigns').getAll()),
        result<Brand[]>(tx.objectStore('brands').getAll()),
      ])
      return {
        campaigns: campaigns.map(row => ({ ...row, plan: cleanPlan(row.plan) })).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        brands: brands.map(brand => brand.name).sort((a, b) => a.localeCompare(b)),
      }
    })
  } catch (error) { return { campaigns: [], brands: [], error: localStorageError(error) } }
}

export async function createBrand(input: unknown): Promise<{ name?: string; error?: string }> {
  const name = typeof input === 'string' ? input.trim().replace(/\s+/g, ' ') : ''
  if (!name || name.length > 80) return { error: 'Enter a brand name of 1–80 characters.' }
  try {
    const brand = await transaction(['brands'], 'readwrite', async tx => {
      const store = tx.objectStore('brands')
      const id = name.toLocaleLowerCase('en-IN')
      const existing = await result<Brand | undefined>(store.get(id))
      if (existing) return existing
      const value = { id, name }
      await result(store.put(value))
      return value
    })
    return { name: brand.name }
  } catch (error) { return { error: localStorageError(error) } }
}

export async function saveCampaign(input: unknown, id: string | null, finalize: boolean): Promise<{ id?: string; brand?: string; error?: string }> {
  try {
    const plan = cleanPlan(input)
    if (!plan.name) plan.name = 'Untitled campaign'
    if (finalize) { const error = bookingError(plan); if (error) return { error } }
    const row: SavedCampaign = { id: id ?? crypto.randomUUID(), status: finalize ? 'ready' : 'draft', plan, updatedAt: new Date().toISOString() }
    await transaction(['campaigns', 'brands', 'creatives'], 'readwrite', async tx => {
      const creativeIds = [...new Set(plan.adSets.flatMap(adSet => [adSet, ...(adSet.additionalChannels ?? [])]).flatMap(creativeFileIds))]
      for (const creativeId of creativeIds) {
        if (!await result(tx.objectStore('creatives').get(creativeId))) throw new Error('A creative file is missing from this browser. Choose the file again before saving.')
      }
      await result(tx.objectStore('campaigns').put(row))
      if (plan.brand) await result(tx.objectStore('brands').put({ id: plan.brand.toLocaleLowerCase('en-IN'), name: plan.brand }))
    })
    return { id: row.id, brand: plan.brand }
  } catch (error) { return { error: localStorageError(error) } }
}

function creativeAsset(creative: StoredCreative): CreativeAsset {
  const { blob, ...metadata } = creative
  return { ...metadata, url: URL.createObjectURL(blob) }
}

export async function saveCreativeFile(file: File): Promise<CreativeAsset> {
  const error = creativeFileError(file)
  if (error) throw new Error(error)
  const data = new Uint8Array(await file.arrayBuffer())
  if (!creativeBytesMatch(data, file.type)) throw new Error('The file contents do not match its format.')
  const stored: StoredCreative = { id: crypto.randomUUID(), filename: file.name, mimeType: file.type, filesize: file.size, blob: file }
  await transaction(['creatives'], 'readwrite', async tx => { await result(tx.objectStore('creatives').put(stored)) })
  return creativeAsset(stored)
}

export async function getCreativeFile(id: string): Promise<CreativeAsset | null> {
  const stored = await transaction(['creatives'], 'readonly', tx => result<StoredCreative | undefined>(tx.objectStore('creatives').get(id)))
  return stored ? creativeAsset(stored) : null
}
