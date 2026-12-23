import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { createBrand, getCreativeFile, localStorageError, saveCampaign, saveCreativeFile, workspace } from './local-workspace'
import { cleanPlan, creativeAssignmentComplete, creativeAssignments, creativeFileIds, creativeForPlatform, creativePlatformSummary, creativeTypeSummary, freshChannel, freshPlan, today } from './booking'

beforeEach(async () => {
  await workspace()
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('network18-ads-local-v1', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction(['campaigns', 'brands', 'creatives'], 'readwrite')
      for (const name of ['campaigns', 'brands', 'creatives']) tx.objectStore(name).clear()
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  })
})

function validPlan() {
  return {
    ...freshPlan(), brand: 'Test brand', start: today(), end: today(),
    adSets: [{ ...freshChannel('Digital'), name: 'Ad set', format: 'Display', platforms: ['Mobile'], title: 'Example ad', url: 'https://example.test' }],
  }
}

test('an empty browser workspace needs no account or server', async () => {
  assert.deepEqual(await workspace(), { campaigns: [], brands: [] })
})

test('brands persist locally, normalize whitespace, and deduplicate case', async () => {
  assert.deepEqual(await createBrand('  Test   Brand  '), { name: 'Test Brand' })
  assert.deepEqual(await createBrand('test brand'), { name: 'Test Brand' })
  assert.deepEqual((await workspace()).brands, ['Test Brand'])
  assert.ok((await createBrand(' ')).error)
  assert.ok((await createBrand('x'.repeat(81))).error)
})

test('drafts can be saved, reopened and updated without creating duplicates', async () => {
  const plan = { ...freshPlan(), name: 'First draft', brand: 'Local brand' }
  const saved = await saveCampaign(plan, null, false)
  assert.ok(saved.id)
  const updated = await saveCampaign({ ...plan, name: 'Updated draft' }, saved.id, false)
  assert.equal(updated.id, saved.id)
  const loaded = await workspace()
  assert.equal(loaded.campaigns.length, 1)
  assert.equal(loaded.campaigns[0].status, 'draft')
  assert.equal(loaded.campaigns[0].plan.name, 'Updated draft')
  assert.deepEqual(loaded.brands, ['Local brand'])
})

test('completed plans remain local and receive ready status', async () => {
  const saved = await saveCampaign(validPlan(), null, true)
  assert.ok(saved.id)
  assert.equal((await workspace()).campaigns[0].status, 'ready')
})

test('incomplete plans cannot be finalized and do not write partial records', async () => {
  assert.ok((await saveCampaign(freshPlan(), null, true)).error)
  assert.deepEqual(await workspace(), { campaigns: [], brands: [] })
})

test('creative bytes survive IndexedDB storage and can be reopened', async () => {
  const data = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
  const file = new File([data], 'creative.png', { type: 'image/png' })
  const creative = await saveCreativeFile(file)
  const loaded = await getCreativeFile(creative.id)
  assert.ok(loaded)
  assert.equal(loaded.filename, file.name)
  assert.equal(loaded.mimeType, file.type)
  assert.deepEqual(new Uint8Array(await (await fetch(loaded.url)).arrayBuffer()), data)
  const plan = validPlan()
  plan.adSets[0].adCreative = creative.id
  const saved = await saveCampaign(plan, null, false)
  assert.ok(saved.id)
  assert.equal((await workspace()).campaigns[0].plan.adSets[0].adCreative, creative.id)
  URL.revokeObjectURL(creative.url)
  URL.revokeObjectURL(loaded.url)
})

test('missing creative references roll back campaign and brand writes', async () => {
  const plan = validPlan()
  plan.adSets[0].adCreative = 'missing-local-file'
  assert.match((await saveCampaign(plan, null, false)).error ?? '', /missing from this browser/)
  assert.deepEqual(await workspace(), { campaigns: [], brands: [] })
})

test('invalid file contents are rejected without creating a stored creative', async () => {
  await assert.rejects(() => saveCreativeFile(new File(['not an image'], 'bad.png', { type: 'image/png' })), /contents do not match/)
  await assert.rejects(() => saveCreativeFile(new File(['html'], 'bad.html', { type: 'text/html' })), /Use JPG/)
  assert.equal(await getCreativeFile('nonexistent'), null)
})

test('browser quota and storage restrictions provide actionable messages', () => {
  assert.match(localStorageError(new DOMException('Full', 'QuotaExceededError')), /out of storage/)
  assert.match(localStorageError(new DOMException('Blocked', 'SecurityError')), /storage is blocked/)
})

test('each ad type retains its own local file through save and reopen', async () => {
  const data = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
  const first = await saveCreativeFile(new File([data], 'homepage.png', { type: 'image/png' }))
  const second = await saveCreativeFile(new File([data], 'article.png', { type: 'image/png' }))
  const plan = validPlan()
  plan.adSets[0].creativeAssignments = [
    { id: 'first', adType: 'Homepage banner', adCreative: first.id },
    { id: 'second', adType: 'Article banner', adCreative: second.id },
  ]
  const saved = await saveCampaign(plan, null, false)
  assert.ok(saved.id)
  const loaded = (await workspace()).campaigns[0].plan.adSets[0]
  assert.deepEqual(creativeAssignments(loaded), plan.adSets[0].creativeAssignments.map(row => ({ ...row, platformCreatives: [{ platform: 'Mobile', adCreative: row.adCreative }] })))
  assert.deepEqual(creativeFileIds(loaded), [first.id, second.id])
  assert.equal(creativeTypeSummary(loaded), 'Homepage banner, Article banner')
  assert.equal((await getCreativeFile(second.id))?.filename, 'article.png')
  URL.revokeObjectURL(first.url)
  URL.revokeObjectURL(second.url)
})

test('legacy single-file drafts keep their creative and ad type', () => {
  const plan = validPlan()
  plan.adSets[0].adType = 'Homepage banner'
  plan.adSets[0].adCreative = 'legacy-file'
  const loaded = cleanPlan(plan).adSets[0]
  assert.deepEqual(creativeAssignments(loaded), [{ id: 'creative-1', adType: 'Homepage banner', adCreative: 'legacy-file', platformCreatives: [{ platform: 'Mobile', adCreative: 'legacy-file' }] }])
  assert.deepEqual(cleanPlan(cleanPlan(plan)), cleanPlan(plan))
  const unassigned = cleanPlan({ ...plan, adSets: [{ ...plan.adSets[0], adType: null }] }).adSets[0]
  assert.equal(creativeAssignments(unassigned)[0].adCreative, 'legacy-file')
})

test('duplicate ad types and ineligible file assignments are rejected', () => {
  const plan = validPlan()
  const row = { id: 'first', adType: 'Homepage banner', adCreative: null }
  const normalize = (rows: unknown) => cleanPlan({ ...plan, adSets: [{ ...plan.adSets[0], creativeAssignments: rows }] })
  assert.throws(() => normalize([row, { ...row, id: 'second' }]), /at most once/)
  assert.throws(() => normalize([row, { ...row, adType: 'Article banner' }]), /unique ID/)
  assert.throws(() => normalize([{ ...row, adType: 'Pre-roll' }]), /at most once/)
  assert.throws(() => normalize([{ ...row, adCreative: 123 }]), /valid file/)
  assert.throws(() => normalize('invalid'), /per available ad type/)
  assert.throws(() => normalize([]), /per available ad type/)
})

test('a missing second creative does not overwrite a previously saved draft', async () => {
  const data = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
  const first = await saveCreativeFile(new File([data], 'first.png', { type: 'image/png' }))
  const plan = validPlan()
  plan.adSets[0].creativeAssignments = [{ id: 'first', adType: 'Homepage banner', adCreative: first.id }]
  const saved = await saveCampaign(plan, null, false)
  assert.ok(saved.id)
  const attempted = { ...plan, adSets: [{ ...plan.adSets[0], creativeAssignments: [...plan.adSets[0].creativeAssignments, { id: 'second', adType: 'Article banner', adCreative: 'missing-second-file' }] }] }
  assert.match((await saveCampaign(attempted, saved.id, false)).error ?? '', /missing from this browser/)
  assert.equal(creativeAssignments((await workspace()).campaigns[0].plan.adSets[0]).length, 1)
  URL.revokeObjectURL(first.url)
})

test('Mobile and Desktop creatives are saved and reopened independently', async () => {
  const data = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
  const mobile = await saveCreativeFile(new File([data], 'mobile.png', { type: 'image/png' }))
  const desktop = await saveCreativeFile(new File([data], 'desktop.png', { type: 'image/png' }))
  const plan = validPlan()
  plan.adSets[0].platforms = ['Mobile', 'Desktop']
  plan.adSets[0].creativeAssignments = [{ id: 'first', adType: 'Homepage banner', adCreative: null, platformCreatives: [
    { platform: 'Mobile', adCreative: mobile.id }, { platform: 'Desktop', adCreative: desktop.id },
  ] }]
  assert.ok((await saveCampaign(plan, null, false)).id)
  const loaded = (await workspace()).campaigns[0].plan.adSets[0]
  const row = creativeAssignments(loaded)[0]
  assert.equal(creativeForPlatform(row, 'Mobile'), mobile.id)
  assert.equal(creativeForPlatform(row, 'Desktop'), desktop.id)
  assert.equal(creativeForPlatform(row, 'Tablet'), null)
  assert.deepEqual(creativeFileIds(loaded), [mobile.id, desktop.id])
  assert.equal(creativeAssignmentComplete(row, loaded.platforms), true)
  assert.match(creativePlatformSummary(loaded), /Mobile \(attached\), Desktop \(attached\)/)
  const mobileOnly = cleanPlan({ ...plan, adSets: [{ ...loaded, platforms: ['Mobile'] }] }).adSets[0]
  assert.equal(creativeForPlatform(creativeAssignments(mobileOnly)[0], 'Desktop'), desktop.id)
  URL.revokeObjectURL(mobile.url)
  URL.revokeObjectURL(desktop.url)
})

test('adding Desktop does not reuse an existing Mobile creative automatically', () => {
  const plan = validPlan()
  plan.adSets[0].adType = 'Homepage banner'
  plan.adSets[0].adCreative = 'legacy-mobile-file'
  const existing = cleanPlan(plan).adSets[0]
  const expanded = cleanPlan({ ...plan, adSets: [{ ...existing, platforms: ['Mobile', 'Desktop'] }] }).adSets[0]
  const row = creativeAssignments(expanded)[0]
  assert.equal(creativeForPlatform(row, 'Mobile'), 'legacy-mobile-file')
  assert.equal(creativeForPlatform(row, 'Desktop'), null)
  assert.equal(creativeAssignmentComplete(row, expanded.platforms), false)
  assert.match(creativePlatformSummary(expanded), /Desktop \(not added\)/)
})

test('clearing a platform file overrides the legacy shared file', () => {
  const plan = validPlan()
  plan.adSets[0].platforms = ['Mobile', 'Desktop']
  plan.adSets[0].creativeAssignments = [{ id: 'first', adType: 'Homepage banner', adCreative: 'legacy-shared', platformCreatives: [
    { platform: 'Mobile', adCreative: null }, { platform: 'Desktop', adCreative: 'desktop-file' },
  ] }]
  const row = creativeAssignments(cleanPlan(plan).adSets[0])[0]
  assert.equal(creativeForPlatform(row, 'Mobile'), null)
  assert.equal(creativeForPlatform(row, 'Desktop'), 'desktop-file')
  assert.equal(creativeAssignmentComplete(row, plan.adSets[0].platforms), false)
})

test('unknown and duplicate creative platforms are rejected', () => {
  const plan = validPlan()
  const normalize = (platformCreatives: unknown) => cleanPlan({ ...plan, adSets: [{ ...plan.adSets[0], creativeAssignments: [{ id: 'first', adType: 'Homepage banner', adCreative: null, platformCreatives }] }] })
  assert.throws(() => normalize([{ platform: 'Unknown', adCreative: null }]), /available creative platform/)
  assert.throws(() => normalize([{ platform: 'Mobile', adCreative: null }, { platform: 'Mobile', adCreative: null }]), /available creative platform/)
  assert.throws(() => normalize([{ platform: 'Desktop', adCreative: 123 }]), /valid creative file/)
  assert.throws(() => normalize('invalid'), /one creative file per platform/)
})

test('a missing Desktop creative prevents partially saving platform assignments', async () => {
  const plan = validPlan()
  plan.adSets[0].platforms = ['Mobile', 'Desktop']
  plan.adSets[0].creativeAssignments = [{ id: 'first', adType: 'Homepage banner', adCreative: null, platformCreatives: [{ platform: 'Desktop', adCreative: 'missing-desktop-file' }] }]
  assert.match((await saveCampaign(plan, null, false)).error ?? '', /missing from this browser/)
  assert.deepEqual(await workspace(), { campaigns: [], brands: [] })
})
