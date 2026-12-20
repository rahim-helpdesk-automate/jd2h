# Seattle Holiday Classic 2026 – Apple Wallet keepsake pass

A commemorative Apple Wallet pass for the inaugural Seattle Holiday Classic
(Saturday, December 19, 2026, Climate Pledge Arena): Washington State vs. Seattle U,
then Washington vs. Baylor. It carries the event artwork, date, venue and
Section 11 / Row Z / Seat 15. It is a keepsake only: it has no barcode and no
Ticketmaster branding, and it is not valid for entry.

`preview.png` shows the intended look. `pass.raw/` holds the unsigned pass
bundle (`pass.json` plus icon, logo, strip and background images at 1x/2x/3x).

## Adding it to Apple Wallet

Wallet only installs passes signed with an Apple Pass Type ID certificate, so the
pass has to be signed under your own Apple Developer account:

1. In the Apple Developer portal, create a **Pass Type ID** (for example
   `pass.com.yourname.keepsakes`) and a certificate for it; install it in Keychain.
2. Export that certificate as `.p12`, then convert it and Apple's WWDR G4 intermediate:

   ```bash
   openssl pkcs12 -in Certificates.p12 -clcerts -nokeys -out signerCert.pem
   openssl pkcs12 -in Certificates.p12 -nocerts -nodes -out signerKey.pem
   openssl x509 -inform der -in AppleWWDRCAG4.cer -out wwdr.pem
   ```

3. Build and sign (team ID is the 10-character ID from your developer account):

   ```bash
   ./build.sh pass.com.yourname.keepsakes ABCDE12345 signerCert.pem signerKey.pem wwdr.pem
   ```

4. AirDrop, email or iMessage `seattle-holiday-classic.pkpass` to your iPhone and tap **Add**.

Keep the `.pem` files out of git.
