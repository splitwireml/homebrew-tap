# Splitwire Homebrew Tap

Official Homebrew tap for [Tremor for macOS](https://github.com/splitwireml/tremor).

## Install Tremor

```bash
brew install --cask splitwireml/tap/tremor
open -a Tremor
```

> **Note (Homebrew 7+):** Passing the fully-qualified `splitwireml/tap/tremor` name automatically taps and trusts the cask, and clears macOS quarantine during installation.

## Fixing a Previous Install Attempt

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
