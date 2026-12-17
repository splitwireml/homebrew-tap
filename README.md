# Splitwire Homebrew Tap

Official Homebrew tap for [Tremor](https://github.com/splitwireml/tremor) and [Atlas - Shift](https://github.com/splitwireml/atlas-shift) for macOS.

## Install Atlas - Shift

Shift gives you a quiet reminder to move after long periods of stillness. The universal app runs on Apple silicon and Intel Macs with macOS 15 or later.

```bash
brew install --cask splitwireml/tap/atlas-shift
open -a "Atlas - Shift"
```

If Homebrew asks for trust, review the [cask](Casks/atlas-shift.rb) first. The app is ad hoc signed and has not been notarized by Apple. See the [installation guide](https://splitwireml.github.io/atlas-shift/#install) or [download the DMG, ZIP and checksums](https://github.com/splitwireml/atlas-shift/releases/latest).

## Install Tremor

```bash
brew install --cask splitwireml/tap/tremor
open -a Tremor
```

> **Note (Homebrew 7+):** Passing the fully-qualified `splitwireml/tap/tremor` name automatically taps and trusts the cask, and clears macOS quarantine during installation.

### Fixing a Previous Tremor Install Attempt

If you previously ran `brew tap splitwireml/tap` and hit `Refusing to load cask ... from untrusted tap` or `"Tremor" Not Opened` (even if you clicked *Move to Trash*):

```bash
brew update
brew trust splitwireml/tap 2>/dev/null || true
brew reinstall --cask --force splitwireml/tap/tremor
open -a Tremor
```

Or if `Tremor.app` is already in `/Applications` and blocked by Gatekeeper:

```bash
xattr -dr com.apple.quarantine /Applications/Tremor.app
open -a Tremor
```
