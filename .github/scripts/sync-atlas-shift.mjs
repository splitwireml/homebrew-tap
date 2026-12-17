import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash, verify } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const repo = 'splitwireml/atlas-shift'
const path = 'Casks/atlas-shift.rb'
const key = {
  key: { kty: 'OKP', crv: 'Ed25519', x: 'KUHF7zFI-FJUNEeP1yNM2Sg2X6cvP0ik5rLDoDagO3w' },
  format: 'jwk',
}
const cask = readFileSync(path, 'utf8')
const current = cask.match(/^  version "(\d+\.\d+\.\d+)"$/m)?.[1]
const previous = cask.match(/^  sha256 "([a-f0-9]{64})"$/m)?.[1]
assert(current && previous, 'Unexpected Shift cask layout')

const release = JSON.parse(execFileSync('gh', ['api', 'repos/' + repo + '/releases/latest']))
const tag = release.tag_name
assert(!release.draft && !release.prerelease && /^v\d+\.\d+\.\d+$/.test(tag), 'Expected a stable release')
const version = tag.slice(1)
const filename = 'Atlas-Shift-' + version + '-macos.zip'
const base = 'https://github.com/' + repo + '/releases/download/' + tag + '/'
const asset = release.assets.find(a => a.name === filename && a.state === 'uploaded')
assert(asset && asset.browser_download_url === base + filename, 'Missing versioned ZIP')
assert.match(asset.digest, /^sha256:[a-f0-9]{64}$/)
const digest = asset.digest.slice(7)

if (version === current) {
  assert.equal(digest, previous, 'Published archive changed without a version bump')
  if (!process.argv.includes('--verify')) {
    console.log('Atlas - Shift ' + version + ' is current.')
    process.exit(0)
  }
} else {
  const old = current.split('.').map(Number)
  const next = version.split('.').map(Number)
  const i = next.findIndex((part, index) => part !== old[index])
  assert(next[i] > old[i], 'Refusing a downgrade')
}

// Verify public assets without executing release code or passing on the tap token.
async function download(name) {
  const response = await fetch(base + name, { signal: AbortSignal.timeout(180000) })
  assert(response.ok, name + ' download failed with HTTP ' + response.status)
  return Buffer.from(await response.arrayBuffer())
}
const sidecar = await download(filename + '.sha256')
assert.equal(sidecar.toString().trim(), digest + '  ' + filename)
const feed = (await download('appcast.xml')).toString()
const [xml, trailer, extra] = feed.split('<!-- sparkle-signatures:')
const signature = trailer?.match(/^edSignature: ([A-Za-z0-9+/=]+)$/m)?.[1]
assert(!extra && signature && verify(null, Buffer.from(xml), key, Buffer.from(signature, 'base64')),
  'Invalid Sparkle feed signature')
assert(xml.includes('<sparkle:bundleIdentifier>com.atlas.shift</sparkle:bundleIdentifier>'))
const enclosure = xml.match(/<enclosure [^>]+>/g)?.find(line => line.includes('url="' + base + filename + '"'))
const zipSignature = enclosure?.match(/sparkle:edSignature="([^"]+)"/)?.[1]
assert(zipSignature, 'No signed enclosure for the exact ZIP URL')
const zip = await download(filename)
assert.equal(createHash('sha256').update(zip).digest('hex'), digest)
assert(verify(null, zip, key, Buffer.from(zipSignature, 'base64')), 'Invalid ZIP signature')
console.log('Verified Atlas - Shift ' + version + ' and its signed archive ' + digest)

// Preserve the trusted tap template, including its installation instructions.
if (version !== current) {
  writeFileSync(path, cask
    .replace('  version "' + current + '"', '  version "' + version + '"')
    .replace('  sha256 "' + previous + '"', '  sha256 "' + digest + '"'))
}
