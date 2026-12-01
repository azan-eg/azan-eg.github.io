package eg.azan.prayer;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/* loaded from: classes.dex */
public class AdhanActivity extends Activity {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean stopping = false;
    private final Runnable watch = new Runnable() { // from class: eg.azan.prayer.AdhanActivity.1
        @Override // java.lang.Runnable
        public void run() {
            if (AdhanActivity.this.stopping || AdhanService.RUNNING) {
                AdhanActivity.this.handler.postDelayed(this, 1000L);
            } else {
                AdhanActivity.this.finish();
            }
        }
    };

    @Override // android.app.Activity
    protected void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(2621440);
        }
        getWindow().addFlags(128);
        String stringExtra = getIntent() != null ? getIntent().getStringExtra("name") : null;
        long longExtra = getIntent() != null ? getIntent().getLongExtra("when", System.currentTimeMillis()) : System.currentTimeMillis();
        if (stringExtra == null) {
            stringExtra = "";
        }
        float f = getResources().getDisplayMetrics().density;
        LinearLayout linearLayout = new LinearLayout(this);
        linearLayout.setOrientation(1);
        linearLayout.setGravity(17);
        linearLayout.setBackgroundColor(Color.parseColor("#0F1724"));
        int i = (int) (28.0f * f);
        linearLayout.setPadding(i, i, i, i);
        TextView textView = new TextView(this);
        textView.setText("حان الآن موعد أذان");
        textView.setTextColor(Color.parseColor("#E8EEF6"));
        textView.setTextSize(2, 24.0f);
        textView.setGravity(17);
        TextView textView2 = new TextView(this);
        textView2.setText(stringExtra);
        textView2.setTextColor(Color.parseColor("#D9BB72"));
        textView2.setTextSize(2, 46.0f);
        textView2.setGravity(17);
        textView2.setPadding(0, (int) (12.0f * f), 0, (int) (6.0f * f));
        TextView textView3 = new TextView(this);
        textView3.setText(Times.clock(longExtra) + " • " + Times.city(this));
        textView3.setTextColor(Color.parseColor("#9FB0C4"));
        textView3.setTextSize(2, 18.0f);
        textView3.setGravity(17);
        textView3.setPadding(0, 0, 0, (int) (34.0f * f));
        Button button = new Button(this);
        button.setText("إيقاف الأذان");
        button.setTextSize(2, 22.0f);
        button.setTextColor(Color.parseColor("#0F1724"));
        GradientDrawable gradientDrawable = new GradientDrawable();
        gradientDrawable.setColor(Color.parseColor("#D9BB72"));
        gradientDrawable.setCornerRadius(40.0f * f);
        button.setBackground(gradientDrawable);
        button.setLayoutParams(new LinearLayout.LayoutParams((int) (240.0f * f), (int) (f * 68.0f)));
        button.setOnClickListener(new View.OnClickListener() {
            @Override // android.view.View.OnClickListener
            public void onClick(View view) {
                AdhanActivity.this.onStopClicked(view);
            }
        });
        linearLayout.addView(textView);
        linearLayout.addView(textView2);
        linearLayout.addView(textView3);
        linearLayout.addView(button);
        setContentView(linearLayout, new ViewGroup.LayoutParams(-1, -1));
        Intent intent = new Intent(this, (Class<?>) AdhanService.class);
        intent.putExtra("name", stringExtra);
        intent.putExtra("when", longExtra);
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                startForegroundService(intent);
            } else {
                startService(intent);
            }
        } catch (Exception e) {
        }
        this.handler.postDelayed(this.watch, 1000L);
    }

    public void onStopClicked(View view) {
        this.stopping = true;
        Intent intent = new Intent(this, (Class<?>) AdhanService.class);
        intent.setAction(AdhanService.ACTION_STOP);
        startService(intent);
        finish();
    }

    @Override // android.app.Activity
    protected void onDestroy() {
        this.handler.removeCallbacks(this.watch);
        super.onDestroy();
    }
}
