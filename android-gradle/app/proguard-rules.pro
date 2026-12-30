# Keep WebView JavaScript bridge methods intact under R8/ProGuard
-keepattributes JavascriptInterface
-keepclassmembers class com.vidyastreak.app.MainActivity$PrintBridge {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep Google Mobile Ads SDK classes
-keep class com.google.android.gms.ads.** { *; }
-dontwarn com.google.android.gms.ads.**
