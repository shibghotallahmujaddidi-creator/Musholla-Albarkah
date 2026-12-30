package id.albarkah.musholla;

import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;

/** Notifikasi masuk waktu sholat. Hanya alarm terdekat yang dipasang; setelah berbunyi, alarm berikutnya dipasang. */
public class Pengingat extends BroadcastReceiver {
    static final int KEKAL = 0x04000000; // PendingIntent.FLAG_IMMUTABLE

    static void pasang(Context c, String json) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Intent i = new Intent(c, Pengingat.class).setAction("adzan");
        PendingIntent p = PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | KEKAL);
        am.cancel(p);
        try {
            JSONArray a = new JSONArray(json);
            for (int k = 0; k < a.length(); k++) {
                JSONObject o = a.getJSONObject(k);
                if (o.getLong("t") <= System.currentTimeMillis() + 1000) continue;
                i.putExtra("j", o.getString("j")).putExtra("i", o.getString("i")).putExtra("t", o.getLong("t"));
                p = PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | KEKAL);
                try { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.getLong("t"), p); }
                catch (SecurityException e) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.getLong("t"), p); }
                return;
            }
        } catch (JSONException e) { }
    }

    @Override public void onReceive(Context c, Intent d) {
        if ("adzan".equals(d.getAction()) && System.currentTimeMillis() - d.getLongExtra("t", 0) < 20 * 60000L) tampil(c, d.getStringExtra("j"), d.getStringExtra("i"));
        pasang(c, c.getSharedPreferences("adzan", 0).getString("jadwal", "[]"));
    }

    static void tampil(Context c, String judul, String isi) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b = new Notification.Builder(c);
        if (Build.VERSION.SDK_INT >= 26) try { // kelas ini baru ada sejak Android 8, dipanggil lewat refleksi
            Class<?> k = Class.forName("android.app.NotificationChannel");
            Object ch = k.getConstructor(String.class, CharSequence.class, int.class).newInstance("adzan", "Waktu sholat", 4);
            NotificationManager.class.getMethod("createNotificationChannel", k).invoke(nm, ch);
            Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "adzan");
        } catch (Exception e) { return; }
        PendingIntent p = PendingIntent.getActivity(c, 2, new Intent(c, Utama.class), PendingIntent.FLAG_UPDATE_CURRENT | KEKAL);
        b.setSmallIcon(R.drawable.notif).setColor(0xFF006A75).setContentTitle(judul).setContentText(isi).setContentIntent(p)
         .setAutoCancel(true).setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH);
        nm.notify(5, b.build());
    }
}
