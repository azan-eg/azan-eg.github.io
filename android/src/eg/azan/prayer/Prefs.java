package eg.azan.prayer;

import android.content.Context;
import android.content.SharedPreferences;

public class Prefs {
    private static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("azan", 0);
    }

    public static boolean alertOn(Context c) { return sp(c).getBoolean("alertOn", true); }
    public static void setAlertOn(Context c, boolean v) { sp(c).edit().putBoolean("alertOn", v).apply(); }

    public static boolean askedBattery(Context c) { return sp(c).getBoolean("askedBattery", false); }
    public static void setAskedBattery(Context c, boolean v) { sp(c).edit().putBoolean("askedBattery", v).apply(); }

    public static void setNext(Context c, String name, long when) {
        sp(c).edit().putString("nextName", name).putLong("nextWhen", when).apply();
    }

    public static long firedWhen(Context c) { return sp(c).getLong("firedWhen", 0); }
    public static void setFiredWhen(Context c, long w) { sp(c).edit().putLong("firedWhen", w).apply(); }

    public static void setLastFire(Context c, String s) { sp(c).edit().putString("lastFire", s).apply(); }

    public static boolean adhkarMorning(Context c) { return sp(c).getBoolean("adhkarMorning", true); }
    public static boolean adhkarEvening(Context c) { return sp(c).getBoolean("adhkarEvening", true); }
    public static void setAdhkar(Context c, boolean m, boolean e) {
        sp(c).edit().putBoolean("adhkarMorning", m).putBoolean("adhkarEvening", e).apply();
    }

    public static boolean qiyam(Context c) { return sp(c).getBoolean("qiyam", false); }
    public static void setQiyam(Context c, boolean v) { sp(c).edit().putBoolean("qiyam", v).apply(); }

    /** Copy of the page's saved data (prayer log, tasbeeh, settings...), so Android backup can keep it. */
    public static String snapshot(Context c) { return sp(c).getString("snapshot", ""); }
    public static void setSnapshot(Context c, String s) { sp(c).edit().putString("snapshot", s).apply(); }
}
