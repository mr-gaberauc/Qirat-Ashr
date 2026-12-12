package net.aljaber.tasmee;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TasmeePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
