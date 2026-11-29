package eg.azan.prayer;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.util.Calendar;

/** All alarms come from the stored page times. If they are missing, a refresh alarm retries later. */
public class Scheduler {
    public static final String ACTION_ALARM = "eg.azan.prayer.ALARM";
    public static final String ACTION_ADHKAR = "eg.azan.prayer.ADHKAR";
    public static final String ACTION_REFRESH = "eg.azan.prayer.REFRESH";
    private static final long TWENTY_MIN = 20L * 60L * 1000L;

    private static int flags() {
        return Build.VERSION.SDK_INT >= 23 ? (PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE) : PendingIntent.FLAG_UPDATE_CURRENT;
    }

    private static void setAt(Context c, int code, Intent i, long when) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = PendingIntent.getBroadcast(c, code, i, flags());
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        if (Build.VERSION.SDK_INT >= 23) {
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
        } else {
            if (exact) am.setExact(AlarmManager.RTC_WAKEUP, when, pi);
            else am.set(AlarmManager.RTC_WAKEUP, when, pi);
        }
    }

    private static void cancel(Context c, int code, String action) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            Intent i = new Intent(c, AlarmReceiver.class);
            i.setAction(action);
            if (am != null) am.cancel(PendingIntent.getBroadcast(c, code, i, flags()));
        } catch (Throwable ignore) {
        }
    }

    public static void scheduleAll(Context c) {
        scheduleNext(c);
        scheduleAdhkar(c);
        scheduleQiyam(c);
    }

    public static void scheduleNext(Context c) {
        try {
            long now = System.currentTimeMillis();
            long fired = Prefs.firedWhen(c);
            if (fired + 1000 > now && fired - now < 60000L) now = fired + 1000; // never schedule the prayer that just fired again
            Object[] n = Times.next(c, now);
            if (n == null) {
                cancel(c, 1, ACTION_ALARM);
                scheduleRefresh(c);
                return;
            }
            String name = (String) n[0];
            long when = ((Long) n[1]).longValue();
            Intent i = new Intent(c, AlarmReceiver.class);
            i.setAction(ACTION_ALARM);
            i.putExtra("name", name);
            i.putExtra("when", when);
            setAt(c, 1, i, when);
            Prefs.setNext(c, name, when);
        } catch (Throwable t) {
            Reporter.report(c, "scheduleNext", t);
        }
    }

    /** Try again in 30 minutes to fetch the missing days (only when a city was chosen). */
    public static void scheduleRefresh(Context c) {
        try {
            if (!Times.hasCity(c)) return;
            Intent i = new Intent(c, AlarmReceiver.class);
            i.setAction(ACTION_REFRESH);
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            long when = System.currentTimeMillis() + 30L * 60L * 1000L;
            PendingIntent pi = PendingIntent.getBroadcast(c, 5, i, flags());
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            else am.set(AlarmManager.RTC_WAKEUP, when, pi);
        } catch (Throwable t) {
            Reporter.report(c, "scheduleRefresh", t);
        }
    }

    /** Morning adhkar 20 minutes after Fajr, evening adhkar 20 minutes after Asr (same as before). */
    public static void scheduleAdhkar(Context c) {
        try {
            boolean m = Prefs.adhkarMorning(c), e = Prefs.adhkarEvening(c);
            if (!m) cancel(c, 2, ACTION_ADHKAR);
            if (!e) cancel(c, 3, ACTION_ADHKAR);
            if (!m && !e) return;
            long now = System.currentTimeMillis();
            long morning = 0, evening = 0;
            Calendar day = Calendar.getInstance();
            for (int i = 0; i < 8 && (morning == 0 || evening == 0); i++) {
                long[] t = Times.epochs(c, day);
                if (t == null) break;
                if (morning == 0 && t[0] + TWENTY_MIN > now) morning = t[0] + TWENTY_MIN;
                if (evening == 0 && t[3] + TWENTY_MIN > now) evening = t[3] + TWENTY_MIN;
                day.add(Calendar.DAY_OF_MONTH, 1);
            }
            if (m && morning > 0) adhkar(c, 2, "morning", morning);
            if (e && evening > 0) adhkar(c, 3, "evening", evening);
        } catch (Throwable t) {
            Reporter.report(c, "scheduleAdhkar", t);
        }
    }

    private static void adhkar(Context c, int code, String which, long when) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction(ACTION_ADHKAR);
        i.putExtra("kind", "adhkar");
        i.putExtra("which", which);
        i.putExtra("when", when);
        setAt(c, code, i, when);
    }

    /** Qiyam: start of the last third of the night = Maghrib + 2/3 of (Maghrib to next Fajr). */
    public static void scheduleQiyam(Context c) {
        try {
            if (!Prefs.qiyam(c)) {
                cancel(c, 4, ACTION_ADHKAR);
                return;
            }
            long now = System.currentTimeMillis();
            Calendar day = Calendar.getInstance();
            day.add(Calendar.DAY_OF_MONTH, -1);
            for (int i = 0; i < 9; i++) {
                Calendar nx = (Calendar) day.clone();
                nx.add(Calendar.DAY_OF_MONTH, 1);
                long[] a = Times.epochs(c, day);
                long[] b = Times.epochs(c, nx);
                if (a == null) {
                    day = nx;
                    continue;
                }
                if (b == null) return;
                long start = a[4] + ((b[0] - a[4]) * 2L) / 3L;
                if (start > now) {
                    Intent in = new Intent(c, AlarmReceiver.class);
                    in.setAction(ACTION_ADHKAR);
                    in.putExtra("kind", "qiyam");
                    in.putExtra("when", start);
                    setAt(c, 4, in, start);
                    return;
                }
                day = nx;
            }
        } catch (Throwable t) {
            Reporter.report(c, "scheduleQiyam", t);
        }
    }

    public static void cancelQiyam(Context c) {
        cancel(c, 4, ACTION_ADHKAR);
    }
}
