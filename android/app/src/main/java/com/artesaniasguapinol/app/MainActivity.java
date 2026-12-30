package com.artesaniasguapinol.app;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    /** Tiempo para que la app ya esté dibujada antes de quitar la foto de atrás. */
    private static final long LAUNCH_PHOTO_DELAY_MS = 1500;

    @Override
    protected void attachBaseContext(Context newBase) {
        Configuration config = new Configuration(newBase.getResources().getConfiguration());
        config.fontScale = Math.min(config.fontScale, 1.15f);
        Context scaled = newBase.createConfigurationContext(config);
        super.attachBaseContext(scaled);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (bridge == null) return;

        // La foto va en el contenedor y no en la ventana: Capacitor repinta el fondo de la ventana.
        View container = (View) bridge.getWebView().getParent();
        container.setBackgroundResource(R.drawable.launch_screen);
        // Transparente mientras carga: deja ver la foto en vez de un fondo blanco.
        bridge.getWebView().setBackgroundColor(Color.TRANSPARENT);
        bridge.addWebViewListener(
            new WebViewListener() {
                private boolean done = false;

                @Override
                public void onPageLoaded(WebView webView) {
                    if (done) return;
                    done = true;
                    // Ya no se ve: se suelta para no gastar memoria.
                    webView.postDelayed(() -> {
                        container.setBackground(null);
                        webView.setBackgroundColor(Color.WHITE);
                    }, LAUNCH_PHOTO_DELAY_MS);
                }
            }
        );
    }
}
