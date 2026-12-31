package com.sigram.terrain;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * SIGRAM Terrain as an Android application. The screens are those of terrain/: they are read from the commune's page, so
 * they stay up to date by themselves, and from the copy inside the application when the page cannot be reached. This class
 * adds what a page cannot have alone: its own icon, the GPS and the camera asked once, a screen that stays lit, files.
 */
public class Main extends Activity {
  static final String HOST = "spaysi69.github.io", ROOT = "/archive-app/terrain/", HOME = "https://" + HOST + ROOT;
  static final int PICK = 1, SHOT = 2, SAVE = 3, ASK_GPS = 11, ASK_CAMERA = 12;
  WebView web;
  volatile boolean inside;             // the copy inside the application is in use
  boolean toldGps, shown; int opening;
  ValueCallback<Uri[]> chosen; File shot;
  GeolocationPermissions.Callback gps; String gpsFrom;
  final List<PermissionRequest> camera = new ArrayList<>(); boolean shotWaits;
  byte[] toSave;

  static String t(String fr, String ar) { return Locale.getDefault().getLanguage().equals("ar") ? ar : fr; }
  boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
  static boolean ours(Uri u) { return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(ROOT); }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.paper));   // the first thing seen is the paper the emblem draws itself on
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setGeolocationEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false);
    s.setUserAgentString(s.getUserAgentString() + " SigramTerrain/1");
    web.addJavascriptInterface(new Bridge(), "SigramPhone");
    web.setWebViewClient(new Pages());
    web.setWebChromeClient(new Chrome());
    ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest r) { return inside ? copy(r.getUrl()) : null; }
    });
    open(getIntent());
  }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (code(i) != null) open(i); }

  /** the code of SIGRAM, when the application is opened by the phone's page: sigram-terrain://lier?c=... */
  static String code(Intent i) {
    Uri u = i == null ? null : i.getData(); if (u == null || !"sigram-terrain".equals(u.getScheme()) || !u.isHierarchical()) return null;
    String c = u.getQueryParameter("c"); return c != null && c.matches("[0-9a-f]{12}\\.[\\w-]{43}\\.[\\w-]{0,400}") ? c : null;
  }
  void open(Intent i) {
    String c = code(i); String u = c == null ? HOME : HOME + "?l=" + System.currentTimeMillis() + "#" + c; int mine = ++opening; shown = false; web.loadUrl(u);
    web.postDelayed(() -> { if (mine == opening && !shown && !inside) { inside = true; web.stopLoading(); web.loadUrl(u); } }, 8000);   // a network that never answers
  }

  /* ----- the copy inside the application */
  WebResourceResponse copy(Uri u) {
    if (!ours(u)) return null;
    String n = u.getPath().substring(ROOT.length()); if (n.isEmpty()) n = "index.html";
    if (n.contains("..") || n.startsWith("image/") && n.endsWith(".webp")) return null;   // the satellite image is not inside
    try {
      InputStream in = getAssets().open("terrain/" + n); Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store");
      String m = n.endsWith(".html") ? "text/html" : n.endsWith(".js") ? "text/javascript" : n.endsWith(".css") ? "text/css" : n.endsWith(".json") ? "application/json" : n.endsWith(".webmanifest") ? "application/manifest+json" : n.endsWith(".png") ? "image/png" : n.endsWith(".webp") ? "image/webp" : n.endsWith(".svg") ? "image/svg+xml" : n.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
      return new WebResourceResponse(m, m.startsWith("text") || m.contains("json") ? "utf-8" : null, 200, "OK", h, in);
    } catch (Exception e) { return null; }
  }
  class Pages extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return inside ? copy(r.getUrl()) : null; }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (ours(r.getUrl())) return false;
      String s = r.getUrl().getScheme(); if ("https".equals(s) || "geo".equals(s)) go(new Intent(Intent.ACTION_VIEW, r.getUrl()));   // the maps, for the way
      return true;
    }
    void useCopy(WebResourceRequest r) { if (r.isForMainFrame() && !inside) { inside = true; web.post(() -> web.loadUrl(r.getUrl().toString())); } }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { useCopy(r); }
    @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) { useCopy(r); }
    @Override public void onPageCommitVisible(WebView v, String u) { shown = true; }
    @Override public void onPageFinished(WebView v, String u) { shown = true; v.evaluateJavascript(FILES, null); }
    @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { recreate(); return true; }   // short of memory: opened again, the work is on the disk
  }
  /** sharing and saving files, which a page inside an application cannot do by itself */
  static final String FILES = "(()=>{if(window.sigramFiles)return;window.sigramFiles=1;const m=new Map(),P=window.SigramPhone,"
    + "b=f=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(r.result.split(',')[1]||'');r.onerror=n;r.readAsDataURL(f)});"
    + "navigator.canShare=o=>!!(o&&o.files&&o.files.length);navigator.share=async o=>{const n=[],d=[];for(const f of o.files){n.push(f.name);d.push(await b(f))}P.share(JSON.stringify([n,d]))};"
    + "const c=URL.createObjectURL.bind(URL);URL.createObjectURL=o=>{const u=c(o);if(o instanceof File)m.set(u,o);return u};"
    + "const k=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){const f=m.get(this.href);if(this.download&&f)b(f).then(x=>P.save(this.download,x));else k.call(this)}})()";

  void go(Intent i) { try { startActivity(i); } catch (Exception e) { say(t("Aucune application ne peut ouvrir ceci.", "لا يوجد تطبيق لفتح هذا.")); } }
  void say(String s) { android.widget.Toast.makeText(this, s, android.widget.Toast.LENGTH_LONG).show(); }

  class Bridge {
    @JavascriptInterface public void share(String json) {
      try {
        org.json.JSONArray a = new org.json.JSONArray(json), n = a.getJSONArray(0), d = a.getJSONArray(1); ArrayList<Uri> l = new ArrayList<>();
        for (int i = 0; i < n.length(); i++) {
          File f = new File(Files.folder(Main.this), n.getString(i).replaceAll("[^\\w.-]", "_"));
          try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(d.getString(i), Base64.DEFAULT)); }
          l.add(Files.uri(f));
        }
        if (l.isEmpty()) return;
        Intent i = new Intent(l.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType("text/plain").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if (l.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, l); else i.putExtra(Intent.EXTRA_STREAM, l.get(0));
        ClipData c = ClipData.newRawUri("", l.get(0)); for (int k = 1; k < l.size(); k++) c.addItem(new ClipData.Item(l.get(k))); i.setClipData(c);
        runOnUiThread(() -> go(Intent.createChooser(i, null)));
      } catch (Exception e) { runOnUiThread(() -> say(t("Le fichier n’a pas pu être préparé.", "تعذر تحضير الملف."))); }
    }
    /** the bar of the telephone takes the colour of the screen: the paper of the opening, then the green */
    @JavascriptInterface public void tone(String colour, boolean light) {
      if (colour == null || !colour.matches("#[0-9a-f]{6}")) return;
      runOnUiThread(() -> { getWindow().setStatusBarColor(android.graphics.Color.parseColor(colour)); View d = getWindow().getDecorView(); d.setSystemUiVisibility(light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0);
        if (Build.VERSION.SDK_INT >= 30 && d.getWindowInsetsController() != null) d.getWindowInsetsController().setSystemBarsAppearance(light ? android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS : 0, android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS); });
    }
    @JavascriptInterface public void save(String name, String data) {
      byte[] b = Base64.decode(data, Base64.DEFAULT);
      runOnUiThread(() -> { toSave = b; start(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE, name), SAVE); });
    }
  }
  boolean start(Intent i, int what) { try { startActivityForResult(i, what); return true; } catch (Exception e) { say(t("Cette action n’est pas possible sur ce téléphone.", "هذا الإجراء غير ممكن على هذا الهاتف.")); return false; } }

  /* ----- the GPS, the camera, the files */
  class Chrome extends WebChromeClient {
    @Override public void onGeolocationPermissionsShowPrompt(String from, GeolocationPermissions.Callback c) {
      if (!from.contains(HOST)) { c.invoke(from, false, false); return; }
      if (has(Manifest.permission.ACCESS_FINE_LOCATION)) { c.invoke(from, true, false); gpsOn(); return; }
      gps = c; gpsFrom = from; requestPermissions(new String[] { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }, ASK_GPS);
    }
    @Override public void onPermissionRequest(PermissionRequest r) {
      boolean video = r.getResources().length == 1 && PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r.getResources()[0]);
      if (!HOST.equals(r.getOrigin().getHost()) || !video) { r.deny(); return; }
      if (has(Manifest.permission.CAMERA)) { r.grant(r.getResources()); return; }
      camera.add(r); requestPermissions(new String[] { Manifest.permission.CAMERA }, ASK_CAMERA);
    }
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
      if (chosen != null) chosen.onReceiveValue(null);
      chosen = c;
      if (p.isCaptureEnabled()) { if (has(Manifest.permission.CAMERA)) photo(); else { shotWaits = true; requestPermissions(new String[] { Manifest.permission.CAMERA }, ASK_CAMERA); } }
      else if (!start(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK)) give(null);
      return true;
    }
  }
  void photo() {
    for (File f : Files.folder(this).listFiles()) if (f.getName().endsWith(".jpg")) f.delete();   // the photos before are already in the application
    shot = new File(Files.folder(this), "photo-" + System.currentTimeMillis() + ".jpg"); Uri u = Files.uri(shot);
    Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
    i.setClipData(ClipData.newRawUri("", u)); if (!start(i, SHOT)) give(null);
  }
  void give(Uri u) { ValueCallback<Uri[]> c = chosen; chosen = null; if (c != null) c.onReceiveValue(u == null ? null : new Uri[] { u }); }

  @Override public void onRequestPermissionsResult(int what, String[] p, int[] r) {
    if (what == ASK_GPS && gps != null) { boolean ok = has(Manifest.permission.ACCESS_FINE_LOCATION) || has(Manifest.permission.ACCESS_COARSE_LOCATION); gps.invoke(gpsFrom, ok, false); gps = null; if (ok) gpsOn(); }
    if (what == ASK_CAMERA) {
      boolean ok = has(Manifest.permission.CAMERA);
      for (PermissionRequest q : camera) if (ok) q.grant(q.getResources()); else q.deny();
      camera.clear();
      if (shotWaits) { shotWaits = false; if (ok) photo(); else { give(null); say(t("Autorisez l’appareil photo dans les réglages du téléphone.", "اسمح بالكاميرا في إعدادات الهاتف.")); } }
    }
  }
  @Override protected void onActivityResult(int what, int r, Intent d) {
    if (what == SHOT) give(r == RESULT_OK && shot != null && shot.length() > 0 ? Files.uri(shot) : null);
    if (what == PICK) give(r == RESULT_OK && d != null ? d.getData() : null);
    if (what == SAVE) {
      if (r == RESULT_OK && d != null && d.getData() != null && toSave != null) {
        try (OutputStream o = getContentResolver().openOutputStream(d.getData())) { o.write(toSave); say(t("Fichier enregistré", "حُفظ الملف")); } catch (Exception e) { say(t("Le fichier n’a pas pu être enregistré.", "تعذر حفظ الملف.")); }
      }
      toSave = null;
    }
  }
  /** the location switched off in the telephone: said once, with the way to it */
  void gpsOn() {
    LocationManager m = getSystemService(LocationManager.class);
    boolean on = Build.VERSION.SDK_INT >= 28 ? m.isLocationEnabled() : m.isProviderEnabled(LocationManager.GPS_PROVIDER);
    if (on || toldGps) return; toldGps = true;
    new AlertDialog.Builder(this).setMessage(t("La localisation du téléphone est éteinte. Allumez-la pour voir où vous êtes.", "خدمة الموقع متوقفة في الهاتف. شغّلها لترى أين أنت."))
      .setPositiveButton(t("Ouvrir les réglages", "فتح الإعدادات"), (d, w) -> go(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS))).setNegativeButton(t("Plus tard", "لاحقاً"), null).show();
  }

  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  /** back closes the sheet that is open; otherwise the application goes to the background, and is found as it was */
  @Override public void onBackPressed() {
    web.evaluateJavascript("(()=>{const b=document.querySelector('.veil [data-s=shut]')||document.querySelector('[data-b=unmode],[data-b=nofault]');if(!b)return 0;b.click();return 1})()", r -> { if (!"1".equals(r)) moveTaskToBack(true); });
  }
}
