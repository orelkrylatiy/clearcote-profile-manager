# Install the fork on Linux (existing profile manager)
 
Download the x86_64 AppImage and SHA256SUMS.txt from https://github.com/orelkrylatiy/clearcote-profile-manager/releases. Verify the archive before running it:
 
```sh
sha256sum -c SHA256SUMS.txt --ignore-missing
gh attestation verify Clearcote-Profile-Manager-0.44.0-x86_64.AppImage -R orelkrylatiy/clearcote-profile-manager
```
 
Use the actual downloaded version in the filename. The manager keeps its existing app ID and product name so the normal Electron user-data location remains compatible. Browser builds, licensing, and the worker are unchanged.
 
Before replacing anything, stop the worker and any automatic restarts, stop the profile browsers, quit the manager, and back up the actual profile directory (normally `~/.config/clearcote-profile-manager` on Linux). Keep the original application. Avoid running two managers or two browsers against one profile directory.
 
Inspect your existing entry points with `command -v clearcote clearcote-launch`, `ls -l ~/.local/bin/clearcote` and `readlink -f ~/.local/bin/clearcote`. The worker may also check the running process name. Do not overwrite an unknown launcher script; preserve its arguments and point it to the new executable only after confirming its behavior.
 
A safe staging location is `~/.local/share/clearcote-fork/clearcote.AppImage` (the basename retains compatibility with the worker's process-name check). Make it executable, open it only after the old manager is closed, and verify that the existing profiles appear. Test one profile and its CDP connection before resuming the worker. If the expected profiles are absent, close the manager and investigate the real user-data path rather than creating replacements.
 
New manager update checks use this fork's GitHub releases. Chromium updates and licensed services remain Clearcote's. AppImage updates are not installed silently; verify and switch the local executable yourself.
