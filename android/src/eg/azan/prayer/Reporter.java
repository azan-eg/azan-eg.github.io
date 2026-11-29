package eg.azan.prayer;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONObject;

/**
 * Anonymous error reporting. Sends only: error kind, app version, Android version,
 * phone maker, and the error text with its stack trace. No city, no IDs, no user data.
 * Limits: same error is sent once per day, at most 8 reports per day.
 */
public class Reporter {
    static final String URL = "https://adhan-push.ahmedmohamedgamal1o1.workers.dev/err";
    private static final String CRASH_FILE = "crash.txt";

    public static String version(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName;
        } catch (Throwable t) {
            return "?";
        }
    }

    public static String trace(Throwable t) {
        StringWriter sw = new StringWriter();
        t.printStackTrace(new PrintWriter(sw));
        return sw.toString();
    }

    /** Non-fatal problem: report in the background. Never throws. */
    public static void report(final Context ctx, final String kind, final String msg, final String stack) {
        try {
            final Context c = ctx.getApplicationContext();
            if (!allow(c, kind + "|" + msg)) return;
            Thread th = new Thread(new Runnable() {
                public void run() {
                    post(c, kind, msg, stack);
                }
            });
            th.setDaemon(true);
            th.start();
        } catch (Throwable ignore) {
        }
    }

    public static void report(Context ctx, String kind, Throwable t) {
        report(ctx, kind, t.getClass().getName() + ": " + t.getMessage(), trace(t));
    }

    /** Fatal crash: write to a file right now (process is about to die); sent on next start. */
    public static void saveCrash(Context ctx, Throwable t) {
        try {
            JSONObject o = new JSONObject();
            o.put("kind", "crash");
            o.put("msg", t.getClass().getName() + ": " + t.getMessage());
            o.put("stack", trace(t));
            FileOutputStream f = new FileOutputStream(new File(ctx.getFilesDir(), CRASH_FILE));
            f.write(o.toString().getBytes("UTF-8"));
            f.close();
        } catch (Throwable ignore) {
        }
    }

    /** Send a saved crash from the last run (call from a background thread). */
    public static void sendPending(Context ctx) {
        try {
            File f = new File(ctx.getFilesDir(), CRASH_FILE);
            if (!f.exists()) return;
            BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = r.readLine()) != null) sb.append(line).append('\n');
            r.close();
            JSONObject o = new JSONObject(sb.toString());
            if (allow(ctx, "crash|" + o.optString("msg"))) {
                if (post(ctx, "crash", o.optString("msg"), o.optString("stack"))) f.delete();
            } else {
                f.delete();
            }
        } catch (Throwable ignore) {
        }
    }

    private static boolean allow(Context c, String key) {
        try {
            SharedPreferences sp = c.getSharedPreferences("rep", 0);
            long day = System.currentTimeMillis() / 86400000L;
            if (sp.getLong("day", 0) != day) {
                sp.edit().clear().putLong("day", day).apply();
            }
            String h = "h" + Integer.toHexString(key.hashCode());
            if (sp.getBoolean(h, false)) return false;
            int n = sp.getInt("n", 0);
            if (n >= 8) return false;
            sp.edit().putBoolean(h, true).putInt("n", n + 1).apply();
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    private static String cut(String s, int n) {
        if (s == null) return "";
        return s.length() > n ? s.substring(0, n) : s;
    }

    static boolean post(Context c, String kind, String msg, String stack) {
        HttpURLConnection h = null;
        try {
            JSONObject o = new JSONObject();
            o.put("src", "app");
            o.put("kind", kind);
            o.put("v", version(c));
            o.put("sdk", Build.VERSION.SDK_INT);
            o.put("mf", cut(Build.MANUFACTURER, 20));
            o.put("msg", cut(msg, 300));
            o.put("stack", cut(stack, 1800));
            byte[] body = o.toString().getBytes("UTF-8");
            h = (HttpURLConnection) new URL(URL).openConnection();
            h.setConnectTimeout(8000);
            h.setReadTimeout(8000);
            h.setRequestMethod("POST");
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "application/json");
            OutputStream os = h.getOutputStream();
            os.write(body);
            os.close();
            int code = h.getResponseCode();
            return code >= 200 && code < 300;
        } catch (Throwable t) {
            return false;
        } finally {
            if (h != null) h.disconnect();
        }
    }
}
