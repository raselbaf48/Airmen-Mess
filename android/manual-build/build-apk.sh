#!/bin/bash
# Manual APK build for Airmen Mess (Gradle daemon/worker sockets cannot
# connect in this sandbox, so only :app:processDebugResources runs under
# Gradle; compile/dex/package/sign are done by hand, mirroring OfficeMate).
#
# Prereqs:
#   npm install --no-save @capacitor/core@7.6.11 @capacitor/android@7.6.11
#   (cd android && gradle :app:processDebugResources)   # linked .ap_ + R.jar
# Signing keystore: manual-build/debug.keystore (alias androiddebugkey,
# password "android") — reuse forever so updates install over.
set -euo pipefail

export JAVA_HOME=$HOME/workspace/android-tools/jdk
export PATH=$JAVA_HOME/bin:$HOME/workspace/android-tools/sdk/build-tools/35.0.0:$PATH
SDK=$HOME/workspace/android-tools/sdk
ANDROID_JAR=$SDK/platforms/android-35/android.jar
ROOT=$HOME/workspace/airmen-mess
MB=$ROOT/android/manual-build
cd "$MB"

# Dependency JARs: every AAR transform classes.jar from the Gradle cache
# (identical dependency set to OfficeMate) plus the plain JAR artifacts
# that have no transform (modules-2) — omitting those loses ~90 classes.
TRANSFORMS=$(find ~/.gradle/caches/8.11.1/transforms -name classes.jar | sort)
M2=~/.gradle/caches/modules-2/files-2.1
EXTRA_JARS="
$M2/androidx.lifecycle/lifecycle-common/2.6.2/10f354fdb64868baecd67128560c5a0d6312c495/lifecycle-common-2.6.2.jar
$M2/org.jetbrains.kotlin/kotlin-stdlib/1.9.25/f700a2f2b8f0d6d0fde48f56d894dc722fb029d7/kotlin-stdlib-1.9.25.jar
$M2/org.jetbrains.kotlinx/kotlinx-coroutines-android/1.6.4/f955fc8b2ad196e2f4429598440e15f7492eeb2b/kotlinx-coroutines-android-1.6.4.jar
$M2/org.jetbrains.kotlinx/kotlinx-coroutines-core-jvm/1.6.4/2c997cd1c0ef33f3e751d3831929aeff1390cb30/kotlinx-coroutines-core-jvm-1.6.4.jar
$M2/androidx.collection/collection-jvm/1.4.2/bc60b5568a66d765a9fe8e266fd0c6c727e0b50b/collection-jvm-1.4.2.jar
$M2/androidx.annotation/annotation-jvm/1.8.1/b8a16fe526014b7941c1debaccaf9c5153692dbb/annotation-jvm-1.8.1.jar
$M2/androidx.arch.core/core-common/2.2.0/5e1b8b81dfd5f52c56a8d53b18ca759c19a301f3/core-common-2.2.0.jar
$M2/androidx.concurrent/concurrent-futures/1.1.0/50b7fb98350d5f42a4e49704b03278542293ba48/concurrent-futures-1.1.0.jar
$M2/com.google.guava/listenablefuture/1.0/c949a840a6acbc5268d088e47b04177bf90b3cad/listenablefuture-1.0.jar
$M2/org.jetbrains/annotations/23.0.0/8cc20c07506ec18e0834947b84a864bfc094484e/annotations-23.0.0.jar
"
APP_R_JAR=$ROOT/android/app/build/intermediates/compile_and_runtime_not_namespaced_r_class_jar/debug/processDebugResources/R.jar
CAP_R_JAR=$ROOT/node_modules/@capacitor/android/capacitor/build/intermediates/compile_r_class_jar/debug/generateDebugRFile/R.jar
AP_FILE=$ROOT/android/app/build/intermediates/linked_resources_binary_format/debug/processDebugResources/linked-resources-binary-format-debug.ap_

CP=$(echo $TRANSFORMS $EXTRA_JARS | tr ' ' ':'):$APP_R_JAR:$CAP_R_JAR:$ANDROID_JAR

echo "== compile capacitor sources"
rm -rf classes-cap && mkdir classes-cap
find $ROOT/node_modules/@capacitor/android/capacitor/src/main/java -name '*.java' > cap-sources.txt
javac -encoding UTF-8 -source 17 -target 17 -cp "$CP" -d classes-cap @cap-sources.txt
jar cf cap.jar -C classes-cap .

echo "== compile app sources"
rm -rf classes-app && mkdir classes-app
javac -encoding UTF-8 -source 17 -target 17 -cp "$CP:cap.jar" -d classes-app \
  $ROOT/android/app/src/main/java/baf/airmenmess/app/MainActivity.java \
  $ROOT/android/app/src/main/java/baf/airmenmess/app/UpdateReceiver.java
jar cf app.jar -C classes-app .

echo "== d8"
rm -rf dex && mkdir dex
# NB: only the app not-namespaced R.jar goes into d8 — it already contains
# the library R classes; adding CAP_R_JAR duplicates them and d8 fails.
d8 --lib "$ANDROID_JAR" --min-api 23 --output dex \
  app.jar cap.jar "$APP_R_JAR" $TRANSFORMS $EXTRA_JARS
ls -la dex/

echo "== stage + package from linked .ap_ (resources.arsc stays Stored)"
rm -rf stage/classes.dex
cp dex/classes.dex stage/classes.dex
cp "$AP_FILE" base.apk
# Add dex + assets into a copy of the .ap_ without recompressing arsc:
# zip updates only the added entries; existing Stored entries stay Stored.
(cd stage && zip -q -r ../base.apk classes.dex assets)
zipalign -f -p 4 base.apk aligned.apk
apksigner sign --ks debug.keystore --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android \
  --out AirmenMess.apk aligned.apk
apksigner verify --print-certs AirmenMess.apk | head -3
aapt2 dump badging AirmenMess.apk | head -8
md5sum AirmenMess.apk
ls -la AirmenMess.apk
