// Submit every sitemap URL to IndexNow (Bing, Yandex, Naver, Seznam and
// other participating search engines). Run after deploying:
//   npm run build && npm run indexnow
// The key file public/730c5409-0e43-421e-bd70-05ea414da5d2.txt must stay live
// at the site root so engines can verify ownership.
import { readFileSync } from 'node:fs'

const HOST = 'datafix.kannada.life'
const KEY = '730c5409-0e43-421e-bd70-05ea414da5d2'

const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urlList.length) throw new Error('indexnow: no URLs found in dist/sitemap.xml')

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  }),
})
console.log(`indexnow: submitted ${urlList.length} URLs, HTTP ${res.status}`)
if (!res.ok) process.exit(1)
