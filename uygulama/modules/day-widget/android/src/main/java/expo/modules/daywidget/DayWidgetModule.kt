package expo.modules.daywidget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray

class DayWidgetModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DayWidget")

    Function("setDays") { json: String ->
      val context = appContext.reactContext ?: return@Function
      val entries = JSONArray(json)
      if (entries.length() > 30) return@Function
      context.getSharedPreferences(DayWidgetProvider.PREFERENCES, 0).edit()
        .putString(DayWidgetProvider.DAYS, json).apply()
      DayWidgetProvider.refresh(context)
    }

    AsyncFunction("requestPin") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      val manager = AppWidgetManager.getInstance(context)
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || !manager.isRequestPinAppWidgetSupported) {
        return@AsyncFunction false
      }
      manager.requestPinAppWidget(ComponentName(context, DayWidgetProvider::class.java), null, null)
    }
  }
}
