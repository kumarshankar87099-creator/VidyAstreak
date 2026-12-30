package com.vidyastreak.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String TAG = "VidyaStreakAds";
    private static final String ASSET_HOME_URL = "file:///android_asset/index.html";
    private static final String ASSET_PREFIX = "file:///android_asset/";
    private static final String OFFICIAL_UPDATE_URL = "https://vidiya-steak.web.app/";
    private static final String VERSION_JSON_URL = "https://vidiya-steak.web.app/version.json";
    private static final int APP_VERSION_CODE = 8;
    private static final int MAX_VERSION_BYTES = 32 * 1024;
    private static final long AD_COOLDOWN_MS = 60_000L; // Minimum 60s between interstitial ads

    private static boolean isAllowedExternalUrl(String url) {
        if (url == null) return false;
        return url.startsWith("mailto:")
            || url.startsWith("https://wa.me/")
            || url.startsWith("https://vidiya-steak.web.app/");
    }

    private WebView webView;
    private InterstitialAd interstitialAd;
    private boolean adLoading = false;
    private long lastAdShownMs = 0L;

    private void notifyJsAdEvent(String eventName) {
        final String safeEv = JSONObject.quote(eventName == null ? "" : eventName);
        runOnUiThread(() -> {
            if (webView != null && !isFinishing()) {
                webView.evaluateJavascript(
                    "if(window.__vidyaOnAdEvent){window.__vidyaOnAdEvent(" + safeEv + ");}",
                    null
                );
            }
        });
    }

    private void loadInterstitialAd() {
        if (adLoading || interstitialAd != null || isFinishing()) return;
        final String unitId = getString(R.string.admob_interstitial_unit_id);
        if (unitId.isEmpty()) return;
        adLoading = true;
        AdRequest adRequest = new AdRequest.Builder().build();
        InterstitialAd.load(
            this,
            unitId,
            adRequest,
            new InterstitialAdLoadCallback() {
                @Override
                public void onAdLoaded(InterstitialAd ad) {
                    adLoading = false;
                    interstitialAd = ad;
                    interstitialAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                        @Override
                        public void onAdDismissedFullScreenContent() {
                            interstitialAd = null;
                            notifyJsAdEvent("dismissed");
                            loadInterstitialAd();
                        }

                        @Override
                        public void onAdFailedToShowFullScreenContent(AdError adError) {
                            Log.w(TAG, "Interstitial failed to show: " + adError.getMessage());
                            interstitialAd = null;
                            notifyJsAdEvent("failed_to_show");
                            loadInterstitialAd();
                        }

                        @Override
                        public void onAdShowedFullScreenContent() {
                            lastAdShownMs = System.currentTimeMillis();
                            notifyJsAdEvent("shown");
                        }
                    });
                }

                @Override
                public void onAdFailedToLoad(LoadAdError loadAdError) {
                    adLoading = false;
                    interstitialAd = null;
                    Log.w(TAG, "Interstitial failed to load: " + loadAdError.getMessage());
                }
            }
        );
    }

    private final class PrintBridge {
        @JavascriptInterface
        public int getAppVersionCode() {
            return APP_VERSION_CODE;
        }

        @JavascriptInterface
        public boolean isAdReady() {
            return interstitialAd != null && (System.currentTimeMillis() - lastAdShownMs >= AD_COOLDOWN_MS);
        }

        @JavascriptInterface
        public void showInterstitialAd(String source) {
            runOnUiThread(() -> {
                if (isFinishing()) return;
                long now = System.currentTimeMillis();
                if (now - lastAdShownMs < AD_COOLDOWN_MS) {
                    notifyJsAdEvent("cooldown");
                    return;
                }
                if (interstitialAd != null) {
                    lastAdShownMs = now;
                    interstitialAd.show(MainActivity.this);
                } else {
                    notifyJsAdEvent("not_ready");
                    loadInterstitialAd();
                }
            });
        }

        @JavascriptInterface
        public void checkNativeUpdate() {
            new Thread(() -> {
                String payload = "{\"ok\":false,\"error\":\"network\"}";
                HttpsURLConnection conn = null;
                try {
                    URL url = new URL(VERSION_JSON_URL + "?t=" + System.currentTimeMillis());
                    conn = (HttpsURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setConnectTimeout(5000);
                    conn.setReadTimeout(5000);
                    conn.setUseCaches(false);
                    conn.setInstanceFollowRedirects(false);
                    conn.setRequestProperty("Accept", "application/json");
                    int code = conn.getResponseCode();
                    if (code == 200) {
                        BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
                        StringBuilder sb = new StringBuilder();
                        char[] buf = new char[1024];
                        int n;
                        while ((n = br.read(buf)) != -1 && sb.length() < MAX_VERSION_BYTES) {
                            sb.append(buf, 0, Math.min(n, MAX_VERSION_BYTES - sb.length()));
                        }
                        br.close();
                        JSONObject parsed = new JSONObject(sb.toString());
                        JSONObject out = new JSONObject();
                        out.put("ok", true);
                        out.put("info", parsed);
                        payload = out.toString();
                    } else {
                        payload = "{\"ok\":false,\"error\":\"http_" + code + "\"}";
                    }
                } catch (Exception ignored) {
                    payload = "{\"ok\":false,\"error\":\"offline\"}";
                } finally {
                    if (conn != null) conn.disconnect();
                }
                final String quoted = JSONObject.quote(payload);
                runOnUiThread(() -> {
                    if (webView != null && !isFinishing()) {
                        webView.evaluateJavascript("if(window.__vidyaOnNativeUpdate){window.__vidyaOnNativeUpdate(" + quoted + ");}", null);
                    }
                });
            }, "VidyaUpdateCheck").start();
        }

        @JavascriptInterface
        public void openUpdatePage() {
            openExternalUrl(OFFICIAL_UPDATE_URL);
        }

        @JavascriptInterface
        public void openExternalUrl(String url) {
            runOnUiThread(() -> {
                if (isFinishing() || url == null) return;
                if (!isAllowedExternalUrl(url)) return;
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    intent.addCategory(Intent.CATEGORY_BROWSABLE);
                    startActivity(intent);
                } catch (Exception ignored) {
                    Toast.makeText(MainActivity.this, "No app found to open link — copied to clipboard.", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void printCurrentPage() {
            runOnUiThread(() -> {
                if (webView == null || isFinishing()) return;
                PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                if (printManager == null) return;
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter("VidyaStreak-BSEB-Paper");
                PrintAttributes attrs = new PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                    .build();
                printManager.print("VidyaStreak-BSEB-Paper", adapter, attrs);
            });
        }
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        if (window != null) {
            window.setStatusBarColor(Color.parseColor("#3730A3"));
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                View decor = window.getDecorView();
                decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            }
        }

        WebView.setWebContentsDebuggingEnabled(false);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#F5F7FC"));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setGeolocationEnabled(false);
        settings.setSupportMultipleWindows(false);
        settings.setSaveFormData(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setTextZoom(100);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);

        webView.addJavascriptInterface(new PrintBridge(), "VidyaPrint");

        webView.setWebViewClient(new WebViewClient() {
            private boolean isAllowedUrl(String url) {
                if (url == null) return false;
                return url.startsWith(ASSET_PREFIX) || "about:blank".equals(url);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl() != null ? request.getUrl().toString() : null;
                if (isAllowedUrl(url)) return false;
                if (isAllowedExternalUrl(url)) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        intent.addCategory(Intent.CATEGORY_BROWSABLE);
                        startActivity(intent);
                    } catch (Exception ignored) {
                        Toast.makeText(MainActivity.this, "No app found to open link — copied to clipboard.", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }

            @SuppressWarnings("deprecation")
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (isAllowedUrl(url)) return false;
                if (isAllowedExternalUrl(url)) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        intent.addCategory(Intent.CATEGORY_BROWSABLE);
                        startActivity(intent);
                    } catch (Exception ignored) {
                        Toast.makeText(MainActivity.this, "No app found to open link — copied to clipboard.", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        if (Build.VERSION.SDK_INT >= 35) {
            webView.setOnApplyWindowInsetsListener((v, windowInsets) -> {
                android.graphics.Insets bars = windowInsets.getInsets(
                    android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return android.view.WindowInsets.CONSUMED;
            });
        }
        webView.loadUrl(ASSET_HOME_URL);

        setContentView(webView);

        // Initialize Google AdMob SDK on a background thread and preload first Interstitial Ad
        new Thread(() -> MobileAds.initialize(this, status -> runOnUiThread(this::loadInterstitialAd)), "VidyaAdMobInit").start();
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                "(function(){" +
                "var pp=document.getElementById('printPreviewOverlay');if(pp&&pp.classList.contains('open')){pp.classList.remove('open');document.body.classList.remove('print-preview-active');return 'pp';}" +
                "var so=document.getElementById('supportOverlay');if(so&&so.classList.contains('open')){so.classList.remove('open');return 'so';}" +
                "var ds=document.getElementById('doubtOverlay');if(ds&&ds.classList.contains('open')){ds.classList.remove('open');return 'ds';}" +
                "var ao=document.getElementById('assignmentOverlay');if(ao&&ao.classList.contains('open')){ao.classList.remove('open');return 'ao';}" +
                "var oo=document.getElementById('offlineOverlay');if(oo&&oo.classList.contains('open')){oo.classList.remove('open');return 'oo';}" +
                "var po=document.getElementById('plannerOverlay');if(po&&po.classList.contains('open')){po.classList.remove('open');return 'po';}" +
                "var fo=document.getElementById('flashOverlay');if(fo&&fo.classList.contains('open')){fo.classList.remove('open');return 'fo';}" +
                "var eo=document.getElementById('eventOverlay');if(eo&&eo.classList.contains('open')){var eb=document.getElementById('evCloseBtn');if(eb){eb.click();}else{eo.classList.remove('open');}return 'ev';}" +
                "var lo=document.getElementById('loginOverlay');if(lo&&lo.classList.contains('open')){var lb=document.getElementById('loginCloseBtn');if(lb){lb.click();}else{lo.classList.remove('open');}return 'login';}" +
                "var m=document.getElementById('modalBackdrop');if(m&&m.classList.contains('open')){m.classList.remove('open');return 'modal';}" +
                "var q=document.getElementById('quizOverlay');if(q&&q.classList.contains('open')){var b=document.getElementById('quizCloseBtn')||document.getElementById('resCloseBtn');if(b){b.click();return 'quiz';}}" +
                "return 'exit';})()",
                value -> {
                    if (value != null && value.contains("exit")) {
                        runOnUiThread(MainActivity.super::onBackPressed);
                    }
                }
            );
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        interstitialAd = null;
        if (webView != null) {
            webView.removeJavascriptInterface("VidyaPrint");
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
