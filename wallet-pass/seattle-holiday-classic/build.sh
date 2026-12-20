#!/usr/bin/env bash
# Builds and signs seattle-holiday-classic.pkpass.
# Needs: an Apple "Pass Type ID" certificate exported from Keychain as PEM (cert + private key)
# and Apple's WWDR G4 intermediate certificate as PEM.
#
#   ./build.sh pass.id.your.name TEAMID1234 signerCert.pem signerKey.pem wwdr.pem
#
# Export tips (macOS Keychain Access): export the Pass Type ID cert as .p12, then
#   openssl pkcs12 -in Certificates.p12 -clcerts -nokeys -out signerCert.pem
#   openssl pkcs12 -in Certificates.p12 -nocerts -nodes -out signerKey.pem
# WWDR G4: download AppleWWDRCAG4.cer from apple.com/certificateauthority, then
#   openssl x509 -inform der -in AppleWWDRCAG4.cer -out wwdr.pem
set -euo pipefail
cd "$(dirname "$0")"
PASS_TYPE_ID=${1:?pass type identifier}; TEAM_ID=${2:?team identifier}
CERT=${3:?signerCert.pem}; KEY=${4:?signerKey.pem}; WWDR=${5:?wwdr.pem}
rm -rf build && mkdir build && cp pass.raw/* build/
sed -i.bak -e "s/PASS_TYPE_IDENTIFIER/$PASS_TYPE_ID/" -e "s/TEAM_IDENTIFIER/$TEAM_ID/" build/pass.json && rm build/pass.json.bak
cd build
python3 - <<'PY'
import hashlib, json, os
files=[f for f in os.listdir('.') if f!='manifest.json']
json.dump({f:hashlib.sha1(open(f,'rb').read()).hexdigest() for f in files}, open('manifest.json','w'), indent=2)
PY
openssl smime -binary -sign -certfile "$(realpath "$WWDR")" -signer "$(realpath "$CERT")" -inkey "$(realpath "$KEY")" \
  -in manifest.json -out signature -outform DER
rm -f ../seattle-holiday-classic.pkpass
zip -q -r ../seattle-holiday-classic.pkpass . -x '.*'
echo "Built $(realpath ../seattle-holiday-classic.pkpass). AirDrop or email it to your iPhone and tap Add."
