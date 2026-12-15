package local.evolve.personal;
import android.app.*;
import android.os.Bundle;
import android.webkit.*;
import android.net.Uri;
import android.content.Intent;
import android.widget.Toast;
import android.view.*;
import java.io.*;
import java.util.*;
public final class Main extends Activity {
 static final String ROOT="https://appassets.androidplatform.net/";
 WebView web;
 ValueCallback<Uri[]> upload;
 String pending;
 public void onCreate(Bundle b){
  super.onCreate(b);
  NotificationManager manager=getSystemService(NotificationManager.class);
  manager.createNotificationChannel(new NotificationChannel("brief","Reminders",NotificationManager.IMPORTANCE_DEFAULT));
  web=new WebView(this);
  setContentView(web);
  web.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;
  });
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return !req.getUrl().toString().startsWith(ROOT);}
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
    String u=req.getUrl().toString();
    if(u.startsWith(ROOT)){
     String path=req.getUrl().getPath().substring(1);
     if(path.isEmpty())path="index.html";
     if(!path.contains(".."))try{
      String type=path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":path.endsWith(".woff2")?"font/woff2":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".png")?"image/png":path.endsWith(".webmanifest")?"application/manifest+json":"text/html";
      return new WebResourceResponse(type,null,getAssets().open(path));
     }catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain",null,null);
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams p){
    if(upload!=null)upload.onReceiveValue(null);
    upload=callback;
    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),11);return true;
   }
  });
  web.addJavascriptInterface(new Object(){
   @JavascriptInterface public boolean allowed(){return manager.areNotificationsEnabled();}
   @JavascriptInterface public void permit(){runOnUiThread(()->{if(android.os.Build.VERSION.SDK_INT>=33)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},5);else Toast.makeText(Main.this,"Check EVOLVE in notification settings",Toast.LENGTH_SHORT).show();});}
   @JavascriptInterface public void remind(String text,String target){
    if(!allowed())return;
    Intent i=new Intent(Main.this,Main.class).putExtra("section",target).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent pi=PendingIntent.getActivity(Main.this,target.hashCode(),i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    Notification note=new Notification.Builder(Main.this,"brief").setContentTitle("EVOLVE").setContentText(text).setSmallIcon(getApplicationInfo().icon).setAutoCancel(true).setContentIntent(pi).addAction(new Notification.Action.Builder(null,"Open",pi).build()).build();
    manager.notify(text.hashCode(),note);
   }
   @JavascriptInterface public void exportFile(String name,String content){
    runOnUiThread(()->{pending=content;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE,name),12);});
   }
  },"EvolveAndroid");
  web.loadUrl(ROOT+"#"+section(getIntent()));
 }
 private String section(Intent i){String s=i.getStringExtra("section");return s!=null&&s.matches("Missions|Home|Goals|Journal|Analytics|Profile|Career")?s:"Home";}
 protected void onNewIntent(Intent i){super.onNewIntent(i);web.evaluateJavascript("window.dispatchEvent(new CustomEvent('evolveOpen',{detail:'"+section(i)+"'}))",null);}
 protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
  if(code==11&&upload!=null){upload.onReceiveValue(uri==null?null:new Uri[]{uri});upload=null;}
  if(code==12){
   if(uri!=null&&pending!=null)try(OutputStream o=getContentResolver().openOutputStream(uri)){
    o.write(pending.getBytes("UTF-8"));
   }catch(Exception ex){Toast.makeText(this,"Export failed",Toast.LENGTH_LONG).show();}
   pending=null;
  }
 }
 public void onBackPressed(){web.evaluateJavascript("(()=>{let c=document.querySelector('[aria-label=Close]');if(c)c.click();else window.dispatchEvent(new Event('androidBack'))})()",null);}
}