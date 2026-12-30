package id.albarkah.musholla;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Memberi akses baca ke gambar kartu dan cadangan saat dibagikan ke aplikasi lain. */
public class Berkas extends ContentProvider {
    File f(Uri u) throws FileNotFoundException {
        File x = new File(new File(getContext().getCacheDir(), "bagi"), new File(String.valueOf(u.getLastPathSegment())).getName());
        if (!x.isFile()) throw new FileNotFoundException();
        return x;
    }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { return ParcelFileDescriptor.open(f(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public String getType(Uri u) { return String.valueOf(u).endsWith(".jpg") ? "image/jpeg" : "application/json"; }
    @Override public Cursor query(Uri u, String[] k, String s, String[] a, String o) {
        if (k == null) k = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(k);
        try {
            File x = f(u); Object[] r = new Object[k.length];
            for (int i = 0; i < k.length; i++) r[i] = OpenableColumns.DISPLAY_NAME.equals(k[i]) ? x.getName() : OpenableColumns.SIZE.equals(k[i]) ? (Object) x.length() : null;
            c.addRow(r);
        } catch (FileNotFoundException e) { }
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
