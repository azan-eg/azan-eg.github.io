package eg.azan.prayer;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/* loaded from: classes.dex */
public class AdhanService extends Service {
    public static final String ACTION_STOP = "eg.azan.prayer.STOP";
    public static final String CHANNEL = "adhan";
    private static final int NOTIF_ID = 42;
    public static volatile boolean RUNNING = false;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private MediaPlayer mp;
    private int previousAlarmVolume = -1;
    private PowerManager.WakeLock wakeLock;

    @Override // android.app.Service
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override // android.app.Service
    public void onCreate() {
        NotificationManager notificationManager;
        super.onCreate();
        RUNNING = true;
        this.audioManager = (AudioManager) getSystemService("audio");
        turnAlarmVolumeUp();
        takeAudioFocus();
        if (Build.VERSION.SDK_INT >= 26 && (notificationManager = (NotificationManager) getSystemService("notification")) != null) {
            NotificationChannel notificationChannel = new NotificationChannel(CHANNEL, "الأذان", 4);
            notificationChannel.setDescription("تنبيه وقت الصلاة");
            notificationChannel.setSound(null, null);
            notificationChannel.enableVibration(true);
            notificationChannel.setLockscreenVisibility(1);
            notificationManager.createNotificationChannel(notificationChannel);
        }
        PowerManager powerManager = (PowerManager) getSystemService("power");
        if (powerManager != null) {
            PowerManager.WakeLock newWakeLock = powerManager.newWakeLock(1, "azan:adhan");
            this.wakeLock = newWakeLock;
            newWakeLock.acquire(900000L);
        }
    }

    @Override // android.app.Service
    public int onStartCommand(Intent intent, int i, int i2) {
        String stringExtra = intent != null ? intent.getStringExtra("name") : null;
        long longExtra = intent != null ? intent.getLongExtra("when", System.currentTimeMillis()) : System.currentTimeMillis();
        if (stringExtra == null) {
            stringExtra = "";
        }
        try {
            startForeground(NOTIF_ID, buildNotification(stringExtra, longExtra));
        } catch (Throwable th) {
            Reporter.report(this, "adhan.foreground", th);
        }
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelf();
            return 2;
        }
        if (this.mp == null) {
            play();
        }
        return 2;
    }

    private void play() {
        try {
            AssetFileDescriptor openFd = getAssets().openFd("adhan.mp3");
            this.mp = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= 21) {
                this.mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(4).setContentType(2).build());
            } else {
                this.mp.setAudioStreamType(4);
            }
            this.mp.setDataSource(openFd.getFileDescriptor(), openFd.getStartOffset(), openFd.getLength());
            openFd.close();
            this.mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { // from class: eg.azan.prayer.AdhanService.1
                @Override // android.media.MediaPlayer.OnCompletionListener
                public void onCompletion(MediaPlayer mediaPlayer) {
                    AdhanService.this.stopSelf();
                }
            });
            this.mp.setOnErrorListener(new MediaPlayer.OnErrorListener() { // from class: eg.azan.prayer.AdhanService.2
                @Override // android.media.MediaPlayer.OnErrorListener
                public boolean onError(MediaPlayer mediaPlayer, int i, int i2) {
                    AdhanService.this.stopSelf();
                    return true;
                }
            });
            this.mp.setVolume(1.0f, 1.0f);
            this.mp.prepare();
            this.mp.start();
        } catch (Exception e) {
            Reporter.report(this, "adhan.play", e);
            stopSelf();
        }
    }

    private void turnAlarmVolumeUp() {
        try {
            AudioManager audioManager = this.audioManager;
            if (audioManager == null) {
                return;
            }
            int streamMaxVolume = audioManager.getStreamMaxVolume(4);
            int streamVolume = this.audioManager.getStreamVolume(4);
            this.previousAlarmVolume = streamVolume;
            if (streamVolume < streamMaxVolume) {
                this.audioManager.setStreamVolume(4, streamMaxVolume, 0);
            }
        } catch (Exception e) {
        }
    }

    private void restoreAlarmVolume() {
        int i;
        try {
            AudioManager audioManager = this.audioManager;
            if (audioManager != null && (i = this.previousAlarmVolume) >= 0) {
                audioManager.setStreamVolume(4, i, 0);
            }
        } catch (Exception e) {
        }
        this.previousAlarmVolume = -1;
    }

    private void takeAudioFocus() {
        try {
            if (this.audioManager == null) {
                return;
            }
            if (Build.VERSION.SDK_INT >= 26) {
                AudioFocusRequest build = new AudioFocusRequest.Builder(1).setAudioAttributes(new AudioAttributes.Builder().setUsage(4).setContentType(2).build()).setWillPauseWhenDucked(false).build();
                this.focusRequest = build;
                this.audioManager.requestAudioFocus(build);
            } else {
                this.audioManager.requestAudioFocus(null, 4, 1);
            }
        } catch (Exception e) {
        }
    }

    private void releaseAudioFocus() {
        if (this.audioManager == null) {
            return;
        }
        if (Build.VERSION.SDK_INT < 26) {
            this.audioManager.abandonAudioFocus(null);
        } else {
            AudioFocusRequest audioFocusRequest = this.focusRequest;
            if (audioFocusRequest != null) {
                this.audioManager.abandonAudioFocusRequest(audioFocusRequest);
            }
        }
        this.focusRequest = null;
    }

    private Notification buildNotification(String str, long j) {
        Intent intent = new Intent(this, (Class<?>) AdhanActivity.class);
        intent.putExtra("name", str);
        intent.putExtra("when", j);
        intent.addFlags(335544320);
        int i = Build.VERSION.SDK_INT >= 23 ? 201326592 : 134217728;
        PendingIntent activity = PendingIntent.getActivity(this, 10, intent, i);
        Intent intent2 = new Intent(this, (Class<?>) AdhanService.class);
        intent2.setAction(ACTION_STOP);
        PendingIntent service = PendingIntent.getService(this, 11, intent2, i);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        builder.setSmallIcon(R.drawable.ic_stat).setContentTitle("حان الآن موعد أذان " + str).setContentText(Times.clock(j) + " • " + Times.city(this)).setCategory("alarm").setPriority(2).setOngoing(true).setAutoCancel(false).setVisibility(1).setContentIntent(activity).setFullScreenIntent(activity, true).setShowWhen(false);
        if (Build.VERSION.SDK_INT >= 23) {
            builder.addAction(new Notification.Action.Builder(Icon.createWithResource(this, R.drawable.ic_stat), "إيقاف الأذان", service).build());
        }
        if (Build.VERSION.SDK_INT >= 31) {
            builder.setForegroundServiceBehavior(1);
        }
        return builder.build();
    }

    @Override // android.app.Service
    public void onDestroy() {
        RUNNING = false;
        MediaPlayer mediaPlayer = this.mp;
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) {
                    this.mp.stop();
                }
            } catch (Exception e) {
            }
            try {
                this.mp.release();
            } catch (Exception e2) {
            }
            this.mp = null;
        }
        PowerManager.WakeLock wakeLock = this.wakeLock;
        if (wakeLock != null && wakeLock.isHeld()) {
            try {
                this.wakeLock.release();
            } catch (Exception e3) {
            }
        }
        this.wakeLock = null;
        releaseAudioFocus();
        restoreAlarmVolume();
        super.onDestroy();
    }
}
