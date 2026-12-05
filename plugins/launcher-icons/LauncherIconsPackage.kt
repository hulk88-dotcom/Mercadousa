import android.content.ComponentName
import android.content.pm.PackageManager
import android.os.Build
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

class LauncherIconsPackage : ReactPackage {
    override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
        listOf(LauncherIcons(context))

    override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}

private class LauncherIcons(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
    private val variants = listOf("original", "alternate_1", "alternate_2", "alternate_3", "alternate_4", "alternate_5")
    private val packageManager = context.packageManager

    override fun getName() = "MercadoLauncherIcons"

    private fun component(variant: String) =
        ComponentName(context.packageName, "${context.packageName}.Launcher_$variant")

    @ReactMethod
    fun current(promise: Promise) {
        try {
            val active = variants.firstOrNull { variant ->
                when (packageManager.getComponentEnabledSetting(component(variant))) {
                    PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
                    PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> variant == "original"
                    else -> false
                }
            }
            promise.resolve(active ?: "original")
        } catch (error: Exception) {
            promise.reject("launcher_icon", error)
        }
    }

    @ReactMethod
    fun apply(variant: String, promise: Promise) {
        if (variant !in variants) {
            promise.reject("launcher_icon", "Unknown launcher icon")
            return
        }
        try {
            val flags = PackageManager.DONT_KILL_APP
            val ordered = listOf(variant) + variants.filter { it != variant }
            val states = ordered.map { candidate ->
                val state = if (candidate == variant) PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                    else PackageManager.COMPONENT_ENABLED_STATE_DISABLED
                component(candidate) to state
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                packageManager.setComponentEnabledSettings(states.map { (name, state) ->
                    PackageManager.ComponentEnabledSetting(name, state, flags)
                })
            } else {
                for ((name, state) in states) packageManager.setComponentEnabledSetting(name, state, flags)
            }
            promise.resolve(variant)
        } catch (error: Exception) {
            promise.reject("launcher_icon", error)
        }
    }
}
