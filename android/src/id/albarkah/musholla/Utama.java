package id.albarkah.musholla;

import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.print.*;
import android.util.Base64;
import android.view.View;
import android.webkit.*;
import java.io.*;
import java.util.ArrayList;
import org.json.*;

/** Menampilkan aplikasi dari folder assets dan menyediakan fungsi Android untuk halaman (window.Native). */
public class Utama extends Activity {
    static final String ASAL = "https://albarkah.local/";
    WebView w, cetakan;
    ValueCallback<Uri[]> pilih;

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        w = new WebView(this);
        w.setBackgroundColor(Color.rgb(0, 106, 117));
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        w.addJavascriptInterface(new Jembatan(), "Native");
        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (!u.startsWith(ASAL)) return null;
                String p = r.getUrl().getPath().substring(1);
                if (p.isEmpty()) p = "index.html";
                try {
                    String t = p.endsWith(".html") ? "text/html" : p.endsWith(".css") ? "text/css" : p.endsWith(".js") ? "text/javascript"
                            : p.endsWith(".webp") ? "image/webp" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
                    return new WebResourceResponse(t, t.startsWith("text") ? "utf-8" : null, getAssets().open(p));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Tidak ada", null, new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) {
                if (u.startsWith(ASAL)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { }
                return true;
            }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (pilih != null) pilih.onReceiveValue(null);
                pilih = c;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(i, 7); } catch (Exception e) { pilih = null; return false; }
                return true;
            }
        });
        setContentView(w);
        w.loadUrl(ASAL + "index.html");
    }

    @Override protected void onActivityResult(int q, int hasil, Intent d) {
        if (q == 7 && pilih != null) {
            pilih.onReceiveValue(hasil == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null);
            pilih = null;
        }
    }

    @Override public void onBackPressed() {
        w.evaluateJavascript("window.kembali?window.kembali():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }

    File folder() { File f = new File(getCacheDir(), "bagi"); f.mkdirs(); return f; }

    Uri tulis(String nama, byte[] isi) throws IOException {
        nama = nama.replaceAll("[^A-Za-z0-9._-]", "-");
        FileOutputStream o = new FileOutputStream(new File(folder(), nama));
        try { o.write(isi); } finally { o.close(); }
        return Uri.parse("content://id.albarkah.musholla.berkas/" + nama);
    }

    void kirim(Intent i, ArrayList<Uri> u) {
        ClipData c = ClipData.newRawUri("", u.get(0));
        for (int k = 1; k < u.size(); k++) c.addItem(new ClipData.Item(u.get(k)));
        i.setClipData(c);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivity(Intent.createChooser(i, "Bagikan"));
    }

    class Jembatan {
        @JavascriptInterface public boolean gelap() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface public void bilah(final String warna, final boolean ikonGelap) {
            runOnUiThread(new Runnable() { @Override public void run() {
                int c;
                try {
                    if (warna.startsWith("#")) c = Color.parseColor(warna);
                    else {
                        String[] p = warna.replaceAll("[^0-9,.]", "").split(",");
                        if (p.length > 3 && Float.parseFloat(p[3]) == 0) return;
                        c = Color.rgb(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]));
                    }
                } catch (Exception e) { return; }
                getWindow().setStatusBarColor(c);
                getWindow().getDecorView().setSystemUiVisibility(ikonGelap ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0);
            }});
        }

        @JavascriptInterface public void salin(String t) {
            ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Musholla Albarkah", t));
        }

        @JavascriptInterface public void wa(String t) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t);
            for (String p : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
                try { startActivity(new Intent(i).setPackage(p)); return; } catch (ActivityNotFoundException e) { }
            }
            startActivity(Intent.createChooser(i, "Bagikan"));
        }

        @JavascriptInterface public void gambar(String json) {
            try {
                JSONArray a = new JSONArray(json);
                ArrayList<Uri> u = new ArrayList<Uri>();
                for (int k = 0; k < a.length(); k++) {
                    String d = a.getJSONObject(k).getString("d");
                    u.add(tulis(a.getJSONObject(k).getString("n"), Base64.decode(d.substring(d.indexOf(',') + 1), Base64.DEFAULT)));
                }
                if (u.size() == 1) kirim(new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u.get(0)), u);
                else kirim(new Intent(Intent.ACTION_SEND_MULTIPLE).setType("image/jpeg").putParcelableArrayListExtra(Intent.EXTRA_STREAM, u), u);
            } catch (Exception e) { pesan(); }
        }

        @JavascriptInterface public void berkas(String nama, String isi) {
            try {
                ArrayList<Uri> u = new ArrayList<Uri>();
                u.add(tulis(nama, isi.getBytes("UTF-8")));
                kirim(new Intent(Intent.ACTION_SEND).setType("application/json").putExtra(Intent.EXTRA_STREAM, u.get(0)), u);
            } catch (Exception e) { pesan(); }
        }

        @JavascriptInterface public void cetak(final String html, final String judul) {
            runOnUiThread(new Runnable() { @Override public void run() {
                cetakan = new WebView(Utama.this);
                cetakan.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView v, String u) {
                        ((PrintManager) getSystemService(PRINT_SERVICE)).print(judul, v.createPrintDocumentAdapter(judul),
                                new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                    }
                });
                cetakan.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
            }});
        }

        @JavascriptInterface public void izinNotif() {
            if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 8);
        }

        @JavascriptInterface public void jadwalkan(String json) {
            getSharedPreferences("adzan", 0).edit().putString("jadwal", json).apply();
            Pengingat.pasang(Utama.this, json);
        }
    }

    void pesan() {
        runOnUiThread(new Runnable() { @Override public void run() {
            android.widget.Toast.makeText(Utama.this, "Berkas belum bisa dibagikan", android.widget.Toast.LENGTH_LONG).show();
        }});
    }
}
