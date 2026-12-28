package com.sigram.terrain;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Lends one file at a time to the camera, or to the application a parcel is shared with. Only what is in the "lent" folder. */
public class Files extends ContentProvider {
  static File folder(Context c) { File f = new File(c.getCacheDir(), "lent"); f.mkdirs(); return f; }
  static Uri uri(File f) { return new Uri.Builder().scheme("content").authority("com.sigram.terrain.files").appendPath(f.getName()).build(); }
  private File file(Uri u) throws FileNotFoundException {
    String n = u.getLastPathSegment();
    if (n == null || !n.matches("[\\w-][\\w.-]{0,80}")) throw new FileNotFoundException();
    return new File(folder(getContext()), n);
  }
  @Override public boolean onCreate() { return true; }
  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.parseMode(mode)); }
  @Override public String getType(Uri u) { return String.valueOf(u).endsWith(".jpg") ? "image/jpeg" : "text/plain"; }
  @Override public Cursor query(Uri u, String[] want, String s, String[] a, String o) {
    File f; try { f = file(u); } catch (FileNotFoundException e) { return null; }
    if (want == null) want = new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE };
    MatrixCursor c = new MatrixCursor(want, 1); Object[] row = new Object[want.length];
    for (int i = 0; i < want.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(want[i]) ? f.getName() : OpenableColumns.SIZE.equals(want[i]) ? (Object) f.length() : null;
    c.addRow(row); return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
