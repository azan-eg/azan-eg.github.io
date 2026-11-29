package eg.azan.prayer;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.Calendar;

public class MainActivity extends Activity {
    private static final int LOCAL_TIMEOUT = 12000;
    private static final long MIN_SPLASH = 4500;
    private static final String REMOTE = "https://azan-eg.github.io/";
    private static final int REMOTE_TIMEOUT = 7000;
    private static final int REQ_NOTIF = 101;

    private LinearLayout overlay;
    private TextView overlayDetail;
    private TextView overlayDua;
    private ImageView overlayLogo;
    private TextView overlayTitle;
    private Button remoteBtn;
    private Button retryBtn;
    private FrameLayout root;
    private LocalServer server;
    private LinearLayout timesBox;
    private WebView web;
    private String localUrl = null;
    private String pendingUrl = REMOTE;
    private boolean pageShown = false;
    private long startMs = 0;
    private boolean permsAsked = false;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final Runnable slow = new Runnable() {
        @Override
        public void run() {
            if (pageShown) return;
            if (!isRemote(pendingUrl) || localUrl == null) showProblem("الصفحة اتأخرت في الفتح");
            else fallbackLocal();
        }
    };

    private static boolean isRemote(String u) {
        return u != null && u.startsWith("http") && !u.startsWith("http://127.0.0.1");
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        try {
            build();
        } catch (Throwable t) {
            Reporter.report(this, "onCreate", t);
            try {
                showProblem("حصل خطأ في الفتح: " + t.getClass().getSimpleName());
            } catch (Throwable ignore) {
            }
        }
    }

    private void build() {
        float d = getResources().getDisplayMetrics().density;
        root = new FrameLayout(this);
        web = new WebView(this);
        WebSettings st = web.getSettings();
        st.setJavaScriptEnabled(true);
        st.setDomStorageEnabled(true);
        st.setDatabaseEnabled(true);
        st.setMediaPlaybackRequiresUserGesture(false);
        st.setCacheMode(WebSettings.LOAD_DEFAULT);
        st.setAllowFileAccess(false);
        web.setBackgroundColor(Color.parseColor("#0B1512"));
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                try {
                    if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR && !m.message().startsWith("Uncaught") && !m.message().startsWith("Failed to load")) {
                        Reporter.report(MainActivity.this, "console", m.message() + " @" + m.sourceId() + ":" + m.lineNumber(), "");
                    }
                } catch (Throwable ignore) {
                }
                return false;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                markShown();
                syncToggle(v);
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r != null && r.isForMainFrame()) {
                    if (!isRemote(pendingUrl) || localUrl == null) {
                        showProblem(e != null ? (e.getDescription() + " (" + e.getErrorCode() + ")") : "");
                    } else {
                        fallbackLocal();
                    }
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail) {
                Reporter.report(MainActivity.this, "webview.gone", "render process gone, crash=" + (Build.VERSION.SDK_INT >= 26 && detail.didCrash()), "");
                try {
                    root.removeView(web);
                    web.destroy();
                } catch (Throwable ignore) {
                }
                recreate();
                return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));

        overlay = new LinearLayout(this);
        overlay.setOrientation(LinearLayout.VERTICAL);
        overlay.setGravity(17);
        overlay.setBackgroundColor(Color.parseColor("#0B1512"));
        int pad = (int) (24 * d);
        overlay.setPadding(pad, pad, pad, pad);
        overlay.setClickable(true);

        overlayLogo = new ImageView(this);
        overlayLogo.setImageResource(R.mipmap.ic_launcher);
        overlayLogo.setAdjustViewBounds(true);
        int sz = (int) (120 * d);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(sz, sz);
        lp.bottomMargin = (int) (22 * d);

        overlayTitle = new TextView(this);
        overlayTitle.setText("");
        overlayTitle.setVisibility(View.GONE);
        overlayTitle.setTextColor(Color.parseColor("#E8EEF6"));
        overlayTitle.setTextSize(2, 34);
        overlayTitle.setTypeface(Typeface.DEFAULT_BOLD);
        overlayTitle.setGravity(17);

        overlayDua = new TextView(this);
        overlayDua.setText("اللهم أعنّي على ذكرك وشكرك وحسن عبادتك");
        overlayDua.setTextColor(Color.parseColor("#D9B25C"));
        overlayDua.setTextSize(2, 19);
        overlayDua.setTypeface(Typeface.SERIF);
        overlayDua.setGravity(17);
        overlayDua.setPadding(0, (int) (18 * d), 0, 0);

        overlayDetail = new TextView(this);
        overlayDetail.setTextColor(Color.parseColor("#8FA3B8"));
        overlayDetail.setTextSize(2, 12);
        overlayDetail.setGravity(17);
        overlayDetail.setPadding(0, (int) (10 * d), 0, (int) (14 * d));
        overlayDetail.setVisibility(View.GONE);

        timesBox = new LinearLayout(this);
        timesBox.setOrientation(LinearLayout.VERTICAL);
        timesBox.setGravity(17);
        timesBox.setVisibility(View.GONE);

        retryBtn = new Button(this);
        retryBtn.setText("جرب تاني");
        retryBtn.setVisibility(View.GONE);
        retryBtn.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                load(pendingUrl, LOCAL_TIMEOUT);
            }
        });
        remoteBtn = new Button(this);
        remoteBtn.setText("افتح من النت");
        remoteBtn.setVisibility(View.GONE);
        remoteBtn.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                load(REMOTE, REMOTE_TIMEOUT);
            }
        });

        overlay.addView(overlayLogo, lp);
        overlay.addView(overlayTitle);
        overlay.addView(overlayDua);
        overlay.addView(overlayDetail);
        overlay.addView(timesBox);
        overlay.addView(retryBtn);
        overlay.addView(remoteBtn);
        root.addView(overlay, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        server = new LocalServer(this);
        int port = server.start();
        localUrl = port > 0 ? "http://127.0.0.1:" + port + "/index.html" : null;
        startMs = SystemClock.elapsedRealtime();
        load(REMOTE, REMOTE_TIMEOUT);
    }

    private void load(String url, int timeoutMs) {
        if (url == null) {
            showProblem("مفيش نسخة محفوظة من الصفحة");
            return;
        }
        pendingUrl = url;
        pageShown = false;
        overlay.setVisibility(View.VISIBLE);
        overlayTitle.setText("");
        overlayTitle.setVisibility(View.GONE);
        overlayDua.setVisibility(View.VISIBLE);
        overlayDetail.setVisibility(View.GONE);
        timesBox.setVisibility(View.GONE);
        retryBtn.setVisibility(View.GONE);
        remoteBtn.setVisibility(View.GONE);
        handler.removeCallbacks(slow);
        handler.postDelayed(slow, timeoutMs);
        try {
            web.loadUrl(url);
        } catch (Throwable e) {
            Reporter.report(this, "loadUrl", e);
            if (!isRemote(url) || localUrl == null) showProblem("مش قادر أحمّل الصفحة");
            else fallbackLocal();
        }
    }

    private void fallbackLocal() {
        handler.removeCallbacks(slow);
        if (localUrl == null) showProblem("مش قادر أفتح الصفحة");
        else load(localUrl, LOCAL_TIMEOUT);
    }

    /** The page owns the city and the times. The app only follows the page's adhan switch. */
    private void syncToggle(WebView v) {
        try {
            v.evaluateJavascript("(function(){try{var t=document.getElementById('alert-toggle');if(t){var push=function(){AndroidApp.setAdhan(t.getAttribute('aria-checked')==='true');};push();t.addEventListener('click',function(){setTimeout(push,80);});}}catch(e){}})();", null);
        } catch (Throwable e) {
            Reporter.report(this, "syncToggle", e);
        }
    }

    private void markShown() {
        if (pageShown) return;
        pageShown = true;
        handler.removeCallbacks(slow);
        long wait = Math.max(0L, MIN_SPLASH - (SystemClock.elapsedRealtime() - startMs));
        handler.postDelayed(new Runnable() {
            public void run() {
                overlay.setVisibility(View.GONE);
            }
        }, wait);
        if (!permsAsked) {
            permsAsked = true;
            handler.postDelayed(new Runnable() {
                public void run() {
                    askPermissions();
                }
            }, wait + 900);
        }
    }

    private void showProblem(String detail) {
        if (pageShown) return;
        handler.removeCallbacks(slow);
        overlay.setVisibility(View.VISIBLE);
        overlayTitle.setText("مش قادر أفتح الصفحة");
        overlayTitle.setVisibility(View.VISIBLE);
        overlayTitle.setTextSize(2, 22);
        overlayDua.setVisibility(View.GONE);
        overlayDetail.setText(((detail == null || detail.isEmpty()) ? "" : detail + "\n") + (pendingUrl != null ? pendingUrl : ""));
        overlayDetail.setVisibility(View.VISIBLE);
        fillTimes();
        timesBox.setVisibility(View.VISIBLE);
        retryBtn.setVisibility(View.VISIBLE);
        remoteBtn.setVisibility(View.VISIBLE);
    }

    /** Offline screen: today's times exactly as the page last showed them (only if a city was chosen). */
    private void fillTimes() {
        try {
            timesBox.removeAllViews();
            if (!Times.hasCity(this)) return;
            long[] t = Times.epochs(this, Calendar.getInstance());
            if (t == null) return;
            float d = getResources().getDisplayMetrics().density;
            TextView h = new TextView(this);
            h.setText("مواقيت النهاردة في " + Times.city(this));
            h.setTextColor(Color.parseColor("#D9BB72"));
            h.setTextSize(2, 18);
            h.setGravity(17);
            h.setPadding(0, 0, 0, (int) (12 * d));
            timesBox.addView(h);
            for (int i = 0; i < 6; i++) {
                if (i == 1) continue;
                TextView r = new TextView(this);
                r.setText(Times.NAMES[i] + "   " + Times.clock(t[i]));
                r.setTextColor(Color.parseColor("#E8EEF6"));
                r.setTextSize(2, 17);
                r.setGravity(17);
                r.setPadding(0, (int) (5 * d), 0, (int) (5 * d));
                timesBox.addView(r);
            }
            Object[] n = Times.next(this, System.currentTimeMillis());
            if (n != null) {
                TextView x = new TextView(this);
                x.setText("الصلاة الجاية: " + n[0] + " " + Times.clock(((Long) n[1]).longValue()));
                x.setTextColor(Color.parseColor("#9FB0C4"));
                x.setTextSize(2, 15);
                x.setGravity(17);
                x.setPadding(0, (int) (12 * d), 0, 0);
                timesBox.addView(x);
            }
        } catch (Throwable e) {
            Reporter.report(this, "fillTimes", e);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        try {
            Scheduler.scheduleAll(this);
            new Thread(new Runnable() {
                public void run() {
                    try {
                        Times.ensureAhead(MainActivity.this);
                        Scheduler.scheduleAll(MainActivity.this);
                    } catch (Throwable t) {
                        Reporter.report(MainActivity.this, "resume", t);
                    }
                }
            }).start();
        } catch (Throwable t) {
            Reporter.report(this, "onResume", t);
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (server != null) server.stop();
        super.onDestroy();
    }

    private void askPermissions() {
        try {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
                requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF);
            }
        } catch (Throwable e) {
            Reporter.report(this, "perm.notif", e);
        }
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
                if (am != null && !am.canScheduleExactAlarms()) {
                    startActivity(new Intent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM", Uri.parse("package:" + getPackageName())));
                }
            }
        } catch (Throwable e) {
            Reporter.report(this, "perm.exact", e);
        }
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null && !pm.isIgnoringBatteryOptimizations(getPackageName()) && !Prefs.askedBattery(this)) {
                    Prefs.setAskedBattery(this, true);
                    new AlertDialog.Builder(this).setTitle("علشان الأذان يشتغل")
                            .setMessage("اسمح للتطبيق إنه يشتغل في الخلفية، علشان الأذان يفضل في معاده حتى لو الشاشة مقفولة.")
                            .setPositiveButton("اسمح", new DialogInterface.OnClickListener() {
                                public void onClick(DialogInterface dialog, int which) {
                                    try {
                                        startActivity(new Intent("android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS", Uri.parse("package:" + getPackageName())));
                                    } catch (Throwable ignore) {
                                    }
                                }
                            }).setNegativeButton("بعدين", null).show();
                }
            }
        } catch (Throwable e) {
            Reporter.report(this, "perm.battery", e);
        }
    }

    /** What the page can call as window.AndroidApp. Old method names are kept so older pages still work. */
    public class Bridge {
        @JavascriptInterface
        public int versionCode() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            } catch (Throwable e) {
                return 0;
            }
        }

        @JavascriptInterface
        public void openUrl(String u) {
            try {
                if (u == null || !u.startsWith("https://github.com/azan-eg/")) return;
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(u));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Throwable e) {
                Reporter.report(MainActivity.this, "openUrl", e);
            }
        }

        /** The city the page shows, plus the exact times it shows (JSON: {"DD-MM-YYYY": {Fajr:..,Isha:..}}). */
        @JavascriptInterface
        public void setTimes(String city, double lat, double lng, String json) {
            if (city == null || city.length() == 0 || json == null) return;
            Times.put(MainActivity.this, city, lat, lng, json);
            Scheduler.scheduleAll(MainActivity.this);
        }

        /** Stored times for a day, in the page's own format, or "" when not stored. */
        @JavascriptInterface
        public String timings(String stamp) {
            return Times.timingsJson(MainActivity.this, String.valueOf(stamp));
        }

        @JavascriptInterface
        public String city() {
            return Times.city(MainActivity.this);
        }

        @JavascriptInterface
        public void setAdhan(boolean on) {
            if (on == Prefs.alertOn(MainActivity.this)) return;
            Prefs.setAlertOn(MainActivity.this, on);
            if (on) Scheduler.scheduleNext(MainActivity.this);
        }

        @JavascriptInterface
        public void setAdhkar(boolean morning, boolean evening) {
            if (morning == Prefs.adhkarMorning(MainActivity.this) && evening == Prefs.adhkarEvening(MainActivity.this)) return;
            Prefs.setAdhkar(MainActivity.this, morning, evening);
            Scheduler.scheduleAdhkar(MainActivity.this);
        }

        @JavascriptInterface
        public void setQiyam(boolean on) {
            if (Prefs.qiyam(MainActivity.this) == on) return;
            Prefs.setQiyam(MainActivity.this, on);
            if (on) Scheduler.scheduleQiyam(MainActivity.this);
            else Scheduler.cancelQiyam(MainActivity.this);
        }

        /** Copy of the page's saved data, kept in app storage so Android backup carries it to a new install. */
        @JavascriptInterface
        public void saveSnapshot(String json) {
            if (json == null || json.length() > 900000) return;
            Prefs.setSnapshot(MainActivity.this, json);
        }

        @JavascriptInterface
        public String snapshot() {
            return Prefs.snapshot(MainActivity.this);
        }

        /** Page JavaScript errors. */
        @JavascriptInterface
        public void reportError(String msg, String stack) {
            Reporter.report(MainActivity.this, "page", String.valueOf(msg), String.valueOf(stack));
        }
    }
}
