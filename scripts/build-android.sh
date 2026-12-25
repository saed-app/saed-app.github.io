#!/bin/bash
# يبني ملف تثبيت أندرويد على الماك: npm run android
# مترجم Kotlin لا يقرأ المسارات العربية، فننسخ ما يحتاجه إلى مجلد باسم إنجليزي ونبني هناك.
set -euo pipefail
cd "$(dirname "$0")/.."

export JAVA_HOME="${JAVA_HOME:-$HOME/.local/saed-jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
GRADLE="$HOME/.local/saed-gradle/gradle-9.8.2/bin/gradle"
BUILD="$HOME/.local/saed-android-build"
OUT="نسخة الجوال"

npx vite build
npx cap sync android

mkdir -p "$BUILD/node_modules" "$OUT"
rsync -a --delete --exclude build --exclude .gradle --exclude .kotlin android/ "$BUILD/android/"
rsync -a --delete --exclude build node_modules/@capacitor/ "$BUILD/node_modules/@capacitor/"
cp package.json "$BUILD/package.json"

# لغة الماك العربية تكتب أرقاماً عربية داخل ملفات البناء، فنثبّتها على الإنجليزية
(cd "$BUILD/android" && "$GRADLE" assembleDebug --no-daemon --console=plain -Duser.language=en -Duser.country=US)

VERSION=$(node -p "require('./package.json').version")
cp "$BUILD/android/app/build/outputs/apk/debug/app-debug.apk" "$OUT/saed-$VERSION.apk"
echo "الملف جاهز: $OUT/saed-$VERSION.apk"
