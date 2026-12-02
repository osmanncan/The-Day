package expo.modules.daywidget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class DayWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    render(context, manager, ids)
    scheduleRollover(context)
  }

  override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) {
    render(context, manager, intArrayOf(id))
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (intent.action in listOf(ROLLOVER, Intent.ACTION_DATE_CHANGED, Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_TIME_CHANGED)) {
      refresh(context)
    }
  }

  override fun onDisabled(context: Context) {
    context.getSystemService(AlarmManager::class.java)?.cancel(rolloverIntent(context))
  }

  companion object {
    const val PREFERENCES = "the_day_widget"
    const val DAYS = "days"
    private const val ROLLOVER = "expo.modules.daywidget.ROLLOVER"
    private val turkish = Locale.forLanguageTag("tr-TR")

    fun refresh(context: Context) {
      val manager = AppWidgetManager.getInstance(context)
      val provider = ComponentName(context, DayWidgetProvider::class.java)
      val ids = manager.getAppWidgetIds(provider)
      render(context, manager, ids)
      if (ids.isNotEmpty()) scheduleRollover(context)
    }

    private fun rolloverIntent(context: Context): PendingIntent = PendingIntent.getBroadcast(
      context, 0, Intent(context, DayWidgetProvider::class.java).setAction(ROLLOVER), PendingIntent.FLAG_IMMUTABLE
    )

    private fun scheduleRollover(context: Context) {
      val midnight = Calendar.getInstance().apply {
        add(Calendar.DAY_OF_YEAR, 1)
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
      }
      context.getSystemService(AlarmManager::class.java)?.setAndAllowWhileIdle(
        AlarmManager.RTC, midnight.timeInMillis, rolloverIntent(context)
      )
    }

    private fun render(context: Context, manager: AppWidgetManager, ids: IntArray) {
      if (ids.isEmpty()) return
      val now = Date()
      val key = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(now)
      val json = context.getSharedPreferences(PREFERENCES, 0).getString(DAYS, "[]")
      val days = runCatching { JSONArray(json) }.getOrElse { JSONArray() }
      val day = (0 until days.length()).firstNotNullOfOrNull { index ->
        days.optJSONObject(index)?.takeIf { it.optString("date") == key }
      } ?: JSONObject()
      val foreground = color(day, "foreground", "#394332")
      val background = color(day, "background", "#EDEEE5")
      val accent = color(day, "accent", "#394332")
      val kicker = day.optString("kicker", SimpleDateFormat("EEEE", turkish).format(now))
      val heading = day.optString("heading", SimpleDateFormat("d MMMM", turkish).format(now))
      val summary = day.optString("subtitle", "Takvimi aç")
      val overview = day.optString("overview")

      val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
        action = Intent.ACTION_VIEW
        data = Uri.parse("theday-portfolio:///?date=$key")
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
      }
      val click = launch?.let { PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE) }

      for (id in ids) {
        val wide = manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) >= 190
        val views = RemoteViews(context.packageName, R.layout.day_widget)
        views.setInt(R.id.day_widget_root, "setBackgroundColor", background)
        views.setTextViewText(R.id.day_widget_kicker, kicker)
        views.setTextViewText(R.id.day_widget_heading, heading)
        views.setTextViewText(R.id.day_widget_summary, summary)
        views.setTextViewText(R.id.day_widget_overview, overview)
        views.setTextColor(R.id.day_widget_kicker, accent)
        views.setTextColor(R.id.day_widget_heading, foreground)
        views.setTextColor(R.id.day_widget_summary, foreground)
        views.setTextColor(R.id.day_widget_overview, foreground)
        views.setViewVisibility(R.id.day_widget_overview, if (wide && overview.isNotEmpty()) View.VISIBLE else View.GONE)
        if (click != null) views.setOnClickPendingIntent(R.id.day_widget_root, click)
        manager.updateAppWidget(id, views)
      }
    }

    private fun color(data: JSONObject, key: String, fallback: String): Int =
      runCatching { Color.parseColor(data.optString(key, fallback)) }.getOrElse { Color.parseColor(fallback) }
  }
}
