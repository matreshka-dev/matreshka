package tmp.matreshka;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Cap 9: System Bars (insetsHandling=native) требует edge-to-edge,
        // иначе safe-area insets в WebView некорректны.
        EdgeToEdge.enable(this);
    }
}
