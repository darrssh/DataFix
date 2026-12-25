import { describe, expect, it } from 'vitest'
import {
  adsenseClientId,
  googleCmpScriptUrl,
  isValidAdsensePublisherId,
  resolveAdSlotId,
} from '../src/lib/adsense'
import { toolFromPath } from '../src/lib/analytics'

describe('AdSense configuration', () => {
  it('accepts only real publisher IDs (ca-pub- + 16 digits)', () => {
    expect(isValidAdsensePublisherId('ca-pub-1234567890123456')).toBe(true)
    expect(isValidAdsensePublisherId('ca-pub-XXXXXXXXXXXXXXXX')).toBe(false)
    expect(isValidAdsensePublisherId('ca-pub-123')).toBe(false)
    expect(isValidAdsensePublisherId('')).toBe(false)
    expect(isValidAdsensePublisherId(undefined)).toBe(false)
  })

  it('treats unset/placeholder client as not configured', () => {
    expect(adsenseClientId({})).toBe('')
    expect(
      adsenseClientId({ VITE_ADSENSE_CLIENT: 'ca-pub-XXXXXXXXXXXXXXXX' }),
    ).toBe('')
    expect(
      adsenseClientId({ VITE_ADSENSE_CLIENT: 'ca-pub-1234567890123456' }),
    ).toBe('ca-pub-1234567890123456')
  })

  it('resolves placement slots with explicit-slot precedence', () => {
    const env = {
      VITE_ADSENSE_SLOT_ARTICLE: '111',
      VITE_ADSENSE_SLOT_HOME: '222',
      VITE_ADSENSE_SLOT_TOOL: '333',
    }
    expect(resolveAdSlotId('article', undefined, env)).toBe('111')
    expect(resolveAdSlotId('home', undefined, env)).toBe('222')
    expect(resolveAdSlotId('tool', undefined, env)).toBe('333')
    expect(resolveAdSlotId('home', '999', env)).toBe('999')
    expect(resolveAdSlotId('generic', undefined, env)).toBe('111')
    expect(resolveAdSlotId('home', undefined, {})).toBeUndefined()
  })

  it('only accepts https CMP script URLs', () => {
    expect(
      googleCmpScriptUrl({
        VITE_GOOGLE_CMP_SCRIPT_URL: 'https://fundingchoices.example/x.js',
      }),
    ).toBe('https://fundingchoices.example/x.js')
    expect(
      googleCmpScriptUrl({ VITE_GOOGLE_CMP_SCRIPT_URL: 'http://example.com/x.js' }),
    ).toBe('')
    expect(googleCmpScriptUrl({})).toBe('')
  })
})

describe('toolFromPath', () => {
  it('derives the tool event parameter from the route', () => {
    expect(toolFromPath('/csv-cleaner')).toBe('csv-cleaner')
    expect(toolFromPath('/compare-csv-files')).toBe('compare-csv-files')
    expect(toolFromPath('/')).toBe('home')
    expect(toolFromPath('')).toBe('home')
  })
})
