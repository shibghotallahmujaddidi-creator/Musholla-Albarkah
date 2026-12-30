#!/bin/bash
# Membangun APK di Ubuntu: apt install aapt apksigner dalvik-exchange libandroid-23-java zipalign default-jdk-headless
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; rm -rf keluar; mkdir -p keluar/kelas keluar/gen
aapt package -f -m -J keluar/gen -M AndroidManifest.xml -S res -A ../docs -I $J -F keluar/a.apk -0 arsc -0 webp -0 woff2
javac -nowarn -source 8 -target 8 -bootclasspath $J -d keluar/kelas $(find src keluar/gen -name '*.java') 2>&1 | grep -v -i 'warning\|note\|picked' || true
dalvik-exchange --dex --min-sdk-version=24 --output=keluar/classes.dex keluar/kelas
(cd keluar && aapt add a.apk classes.dex >/dev/null); zipalign -f -p 4 keluar/a.apk keluar/b.apk
[ -f kunci.jks ] || keytool -genkeypair -keystore kunci.jks -storepass albarkah -alias albarkah -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Musholla Albarkah" 2>/dev/null
apksigner sign --ks kunci.jks --ks-pass pass:albarkah --min-sdk-version 24 --out ../unduhan/Musholla-Albarkah.apk keluar/b.apk
apksigner verify --verbose --min-sdk-version 24 ../unduhan/Musholla-Albarkah.apk | head -5
