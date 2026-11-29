package eg.azan.prayer;

import android.app.Application;

public class App extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
            public void uncaughtException(Thread t, Throwable e) {
                Reporter.saveCrash(App.this, e);
                if (prev != null) prev.uncaughtException(t, e);
            }
        });
        Thread th = new Thread(new Runnable() {
            public void run() {
                Reporter.sendPending(App.this);
            }
        });
        th.setDaemon(true);
        th.start();
    }
}
