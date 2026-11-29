package eg.azan.prayer;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class AlarmReceiver extends BroadcastReceiver {
    /** An alarm that arrives later than this (phone was off, deep sleep) is skipped, not played at the wrong time. */
    private static final long MAX_LATE = 10L * 60L * 1000L;

    @Override
    public void onReceive(final Context context, Intent intent) {
        try {
            String action = intent != null ? intent.getAction() : null;
            String kind = intent != null ? intent.getStringExtra("kind") : null;
            long when = intent != null ? intent.getLongExtra("when", System.currentTimeMillis()) : System.currentTimeMillis();
            boolean late = System.currentTimeMillis() - when > MAX_LATE;

            if (Scheduler.ACTION_REFRESH.equals(action)) {
                refresh(context);
                return;
            }
            if ("adhkar".equals(kind)) {
                if (!late) adhkar(context, intent.getStringExtra("which"));
                Scheduler.scheduleAdhkar(context);
            } else if ("qiyam".equals(kind)) {
                if (!late) qiyam(context);
                Scheduler.scheduleQiyam(context);
            } else {
                String name = intent != null ? intent.getStringExtra("name") : null;
                if (name == null) name = "";
                Prefs.setFiredWhen(context, when);
                if (Prefs.alertOn(context) && !late) startAdhan(context, name, when);
                Prefs.setLastFire(context, name + "@" + when);
            }
            Scheduler.scheduleNext(context);
            refresh(context);
        } catch (Throwable t) {
            Reporter.report(context, "alarm", t);
            try {
                Scheduler.scheduleAll(context);
            } catch (Throwable ignore) {
            }
        }
    }

    /** Fetch missing days in the background (only when something is missing), then schedule again. */
    private void refresh(final Context context) {
        final PendingResult pr = goAsync();
        new Thread(new Runnable() {
            public void run() {
                try {
                    Times.ensureAhead(context);
                    Scheduler.scheduleAll(context);
                } catch (Throwable t) {
                    Reporter.report(context, "refresh", t);
                } finally {
                    pr.finish();
                }
            }
        }).start();
    }

    private void startAdhan(Context context, String name, long when) {
        Intent s = new Intent(context, AdhanService.class);
        s.putExtra("name", name);
        s.putExtra("when", when);
        try {
            if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(s);
            else context.startService(s);
        } catch (Throwable e) {
            Reporter.report(context, "adhan.start", e);
            try {
                Intent a = new Intent(context, AdhanActivity.class);
                a.putExtra("name", name);
                a.putExtra("when", when);
                a.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                context.startActivity(a);
            } catch (Throwable e2) {
                Reporter.report(context, "adhan.start2", e2);
            }
        }
    }

    private int piFlags() {
        return Build.VERSION.SDK_INT >= 23 ? (PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE) : PendingIntent.FLAG_UPDATE_CURRENT;
    }

    private void notify(Context context, String channel, String channelName, String channelDesc, boolean vibrate,
                        int reqCode, int id, String title, String text) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(channel, channelName, NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription(channelDesc);
            if (vibrate) {
                ch.enableVibration(true);
                ch.setVibrationPattern(new long[]{0, 250, 150, 250});
            }
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(context, reqCode, open, piFlags());
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(context, channel) : new Notification.Builder(context);
        b.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(text).setAutoCancel(true).setContentIntent(pi);
        if (Build.VERSION.SDK_INT < 26) {
            b.setDefaults(Notification.DEFAULT_ALL);
            if (vibrate) b.setVibrate(new long[]{0, 250, 150, 250});
        }
        nm.notify(id, b.build());
    }

    private void qiyam(Context context) {
        Prefs.setLastFire(context, "qiyam@" + System.currentTimeMillis());
        try {
            notify(context, "qiyam", "قيام الليل", "تنبيه بداية آخر ثلث الليل", false, 23, 73,
                    "وقت قيام الليل", "بدأ آخر ثلث الليل، وقت الدعاء والاستغفار");
        } catch (Throwable e) {
            Reporter.report(context, "qiyam.notify", e);
        }
    }

    private void adhkar(Context context, String which) {
        boolean morning = !"evening".equals(which);
        Prefs.setLastFire(context, "adhkar-" + which + "@" + System.currentTimeMillis());
        try {
            notify(context, "adhkar", "أذكار الصباح والمساء", "تنبيه أذكار الصباح والمساء", true, morning ? 21 : 22, morning ? 71 : 72,
                    morning ? "وقت أذكار الصباح" : "وقت أذكار المساء",
                    morning ? "دوس تفتح أذكار الصباح واقراها" : "دوس تفتح أذكار المساء واقراها");
        } catch (Throwable e) {
            Reporter.report(context, "adhkar.notify", e);
        }
    }
}
