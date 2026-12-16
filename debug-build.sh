#!/bin/bash
cd /c/p/app/android || exit 1
export JAVA_HOME="C:/Program Files/Eclipse Adoptium/jdk-17.0.21.10002-hotspot"
export ANDROID_HOME="C:/Users/shiva/AppData/Local/Android/Sdk"
./gradlew assembleDebug --no-daemon --console=plain > /c/p/gradle-ui.log 2>&1
echo "GRADLE_EXIT:$?" >> /c/p/gradle-ui.log
