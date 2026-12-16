// Automated verification: starts the Vite dev server, opens the app in headless
// Chromium, navigates A -> B and prints every console warning/error.
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'

const executablePath =
  process.env.CHROMIUM_PATH ||
  ['/root/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome', '/usr/bin/chromium', '/usr/local/bin/google-chrome-stable'].find(existsSync)
const server = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] })
const page = await browser.newPage()
const logs = []
page.on('console', (msg) => {
  if (['warning', 'error'].includes(msg.type())) logs.push(`[console.${msg.type()}] ${msg.text()}`)
  else console.log(`[console.${msg.type()}] ${msg.text()}`)
})
page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}`))

const from = process.argv[2] ?? '/a/1/a1'
const to = process.argv[3] ?? '/b/2/b1'
await page.goto(`http://localhost:5199${from}`)
await page.waitForSelector('.layout')
console.log('initial URL:', page.url(), '| body:', (await page.locator('#app').innerText()).replace(/\s+/g, ' '))
await page.click(`a[href="${to}"]`)
await page.waitForTimeout(800)
console.log('final URL:', page.url(), '| body:', (await page.locator('#app').innerText()).replace(/\s+/g, ' '))

await browser.close()
await server.close()
console.log('\n--- captured warnings/errors ---')
console.log(logs.length ? logs.join('\n') : '(none)')
if (logs.length) process.exitCode = 1
