package eg.azan.prayer;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Calendar;
import java.util.Iterator;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/**
 * Prayer times kept for the native alarms.
 * The page is the source of truth: it hands over the exact times it shows, for the city the user chose.
 * If the phone is offline for days, the app fetches the next days itself from the same source and the
 * same settings the page uses (Aladhan, method 5, the same latitude and longitude the page sent).
 * There is no built-in city and no built-in calculation.
 */
public class Times {
    public static final String[] KEYS = {"Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"};
    public static final String[] NAMES = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
    private static final Pattern HM = Pattern.compile("(\\d{1,2}):(\\d{2})");

    private static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("times", 0);
    }

    public static String stamp(Calendar c) {
        return String.format(Locale.US, "%02d-%02d-%04d", c.get(Calendar.DAY_OF_MONTH), c.get(Calendar.MONTH) + 1, c.get(Calendar.YEAR));
    }

    public static String clock(long t) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(t);
        return String.format(Locale.US, "%02d:%02d", c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE));
    }

    public static String city(Context c) {
        return sp(c).getString("city", "");
    }

    public static boolean hasCity(Context c) {
        return city(c).length() > 0;
    }

    private static JSONObject days(Context c) {
        try {
            return new JSONObject(sp(c).getString("days", "{}"));
        } catch (Throwable t) {
            return new JSONObject();
        }
    }

    /** Normalize one day to {Fajr:"HH:MM",...} or null if a prayer is missing. */
    private static JSONObject clean(JSONObject in) {
        try {
            JSONObject out = new JSONObject();
            for (String k : KEYS) {
                Matcher m = HM.matcher(String.valueOf(in.opt(k)));
                if (!m.find()) return null;
                out.put(k, String.format(Locale.US, "%02d:%02d", Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))));
            }
            return out;
        } catch (Throwable t) {
            return null;
        }
    }

    /** From the page: its city and the times it shows. Replaces everything when the city changes. */
    public static synchronized void put(Context c, String city, double lat, double lng, String json) {
        try {
            SharedPreferences s = sp(c);
            JSONObject all = city.equals(s.getString("city", "")) ? days(c) : new JSONObject();
            JSONObject in = new JSONObject(json);
            Iterator<String> it = in.keys();
            while (it.hasNext()) {
                String stamp = it.next();
                JSONObject d = clean(in.optJSONObject(stamp));
                if (d != null) all.put(stamp, d);
            }
            prune(all);
            s.edit().putString("city", city).putString("lat", String.valueOf(lat))
                    .putString("lng", String.valueOf(lng)).putString("days", all.toString()).apply();
        } catch (Throwable t) {
            Reporter.report(c, "times.put", t);
        }
    }

    private static void prune(JSONObject all) {
        Calendar old = Calendar.getInstance();
        old.add(Calendar.DAY_OF_MONTH, -2);
        long limit = old.getTimeInMillis();
        Iterator<String> it = all.keys();
        java.util.ArrayList<String> kill = new java.util.ArrayList<String>();
        while (it.hasNext()) {
            String k = it.next();
            try {
                String[] p = k.split("-");
                Calendar d = Calendar.getInstance();
                d.set(Integer.parseInt(p[2]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[0]), 12, 0, 0);
                if (d.getTimeInMillis() < limit) kill.add(k);
            } catch (Throwable t) {
                kill.add(k);
            }
        }
        for (String k : kill) all.remove(k);
    }

    /** The day's times as the page's JSON ({"hijri":"","timings":{...}}) or "" when not stored. */
    public static String timingsJson(Context c, String stamp) {
        try {
            JSONObject d = days(c).optJSONObject(stamp);
            if (d == null) return "";
            JSONObject o = new JSONObject();
            o.put("hijri", "");
            o.put("timings", d);
            return o.toString();
        } catch (Throwable t) {
            return "";
        }
    }

    /** Six epoch times (Fajr..Isha) for a day, or null when we do not have that day. */
    public static long[] epochs(Context c, Calendar day) {
        JSONObject d = days(c).optJSONObject(stamp(day));
        if (d == null) return null;
        long[] r = new long[6];
        for (int i = 0; i < 6; i++) {
            Matcher m = HM.matcher(d.optString(KEYS[i]));
            if (!m.find()) return null;
            Calendar t = (Calendar) day.clone();
            t.set(Calendar.HOUR_OF_DAY, Integer.parseInt(m.group(1)));
            t.set(Calendar.MINUTE, Integer.parseInt(m.group(2)));
            t.set(Calendar.SECOND, 0);
            t.set(Calendar.MILLISECOND, 0);
            r[i] = t.getTimeInMillis();
        }
        return r;
    }

    /** Next prayer (not sunrise) after now: {name, epoch} or null when no stored day has one. */
    public static Object[] next(Context c, long now) {
        Calendar day = Calendar.getInstance();
        for (int i = 0; i < 10; i++) {
            long[] t = epochs(c, day);
            if (t != null) {
                for (int k = 0; k < 6; k++) {
                    if (k == 1) continue;
                    if (t[k] > now) return new Object[]{NAMES[k], Long.valueOf(t[k])};
                }
            } else {
                return null; // a gap: do not skip ahead, fetch it first
            }
            day.add(Calendar.DAY_OF_MONTH, 1);
        }
        return null;
    }

    /** Make sure today and the next days are stored (needs network only when something is missing). */
    public static void ensureAhead(Context c) {
        try {
            if (!hasCity(c)) return;
            double lat = Double.parseDouble(sp(c).getString("lat", "x"));
            double lng = Double.parseDouble(sp(c).getString("lng", "x"));
            Calendar day = Calendar.getInstance();
            for (int i = 0; i < 6; i++) {
                if (days(c).optJSONObject(stamp(day)) == null) {
                    if (!fetch(c, day, lat, lng)) return;
                }
                day.add(Calendar.DAY_OF_MONTH, 1);
            }
        } catch (Throwable t) {
            // offline or bad coordinates: try again later
        }
    }

    private static boolean fetch(Context c, Calendar day, double lat, double lng) {
        HttpURLConnection h = null;
        try {
            String u = "https://api.aladhan.com/v1/timings/" + stamp(day) + "?latitude=" + lat + "&longitude=" + lng + "&method=5";
            h = (HttpURLConnection) new URL(u).openConnection();
            h.setConnectTimeout(8000);
            h.setReadTimeout(8000);
            if (h.getResponseCode() != 200) return false;
            BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
            r.close();
            JSONObject t = clean(new JSONObject(sb.toString()).getJSONObject("data").getJSONObject("timings"));
            if (t == null) return false;
            synchronized (Times.class) {
                SharedPreferences s = sp(c);
                JSONObject all = days(c);
                if (!all.has(stamp(day))) all.put(stamp(day), t); // never overwrite what the page sent
                s.edit().putString("days", all.toString()).apply();
            }
            return true;
        } catch (Throwable t) {
            return false;
        } finally {
            if (h != null) h.disconnect();
        }
    }
}
