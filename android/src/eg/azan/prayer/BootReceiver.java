package eg.azan.prayer;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(final Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        String a = intent.getAction();
        if ("android.intent.action.BOOT_COMPLETED".equals(a)
                || "android.intent.action.MY_PACKAGE_REPLACED".equals(a)
                || "android.intent.action.QUICKBOOT_POWERON".equals(a)
                || "android.intent.action.TIME_SET".equals(a)
                || "android.intent.action.TIMEZONE_CHANGED".equals(a)) {
            try {
                Scheduler.scheduleAll(context);
                final PendingResult pr = goAsync();
                new Thread(new Runnable() {
                    public void run() {
                        try {
                            Times.ensureAhead(context);
                            Scheduler.scheduleAll(context);
                        } catch (Throwable t) {
                            Reporter.report(context, "boot", t);
                        } finally {
                            pr.finish();
                        }
                    }
                }).start();
            } catch (Throwable t) {
                Reporter.report(context, "boot", t);
            }
        }
    }
}
