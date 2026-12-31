#!/usr/bin/env python3
"""Encrypt the tracker data for the shared login.

  CATHAY_USER=cathay CATHAY_PASS='...' python3 encrypt_data.py full.json data.enc.json 2027-01-14

Output is AES-256-GCM ciphertext (key = PBKDF2-SHA256, 600,000 rounds, from "user:password"), safe to commit.
The username, password and the plain data are never stored in the repository.
Re-run this each time the data changes, then commit data.enc.json.
"""
import base64, gzip, json, os, sys
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
src, out, exp = sys.argv[1], sys.argv[2], sys.argv[3]
user, pw = os.environ['CATHAY_USER'].strip().lower(), os.environ['CATHAY_PASS']
data = json.load(open(src))['data']
plain = gzip.compress(json.dumps({'exp': exp, 'data': data}, separators=(',', ':')).encode(), 9)
salt, iv, N = os.urandom(16), os.urandom(12), 600000
key = PBKDF2HMAC(hashes.SHA256(), 32, salt, N).derive((user + ':' + pw).encode())
ct = AESGCM(key).encrypt(iv, plain, b'cathay-tracker-v1')
b = lambda x: base64.b64encode(x).decode()
json.dump({'v': 1, 'n': N, 'salt': b(salt), 'iv': b(iv), 'ct': b(ct)}, open(out, 'w'), separators=(',', ':'))
print('wrote', out, len(ct), 'bytes')
