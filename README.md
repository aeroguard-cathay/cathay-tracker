# Cathay Pacific Training Tracker

Sign-in site. The page holds no tracker data: after a Microsoft sign-in the data service
(a Power Automate flow, address in `config.js`) returns the data for that person's role.

- **management**: the full tracker (`app.js`)
- **instructor**: only their own IP Briefs & Goals (`inst.js`)

`tools/split_data.py` turns the tracker data into the files the service serves.
Preview locally with `?preview=full` or `?preview=ip` (needs `_preview/*.json`, git-ignored).

## Temporary shared login
`data.enc.json` holds the full tracker data encrypted (AES-256-GCM, PBKDF2 600k rounds). The login page decrypts it in the browser with the shared username and password; nothing is sent anywhere. The username, password and plain data are not in this repository. To refresh or replace it: `tools/encrypt_data.py` (see its header), then commit the new `data.enc.json`. The expiry date inside the file only stops the page from opening it; because old versions stay in git history, treat a shared password as permanently known to everyone who had it.
