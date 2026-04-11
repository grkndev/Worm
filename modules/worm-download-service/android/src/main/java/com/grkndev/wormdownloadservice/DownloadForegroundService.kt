package com.grkndev.wormdownloadservice

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.IBinder
import android.provider.MediaStore
import kotlinx.coroutines.*
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import kotlin.coroutines.coroutineContext

class DownloadForegroundService : Service() {

    companion object {
        const val CHANNEL_PROGRESS_ID = "worm_progress"
        const val CHANNEL_COMPLETED_ID = "worm_completed"
        const val NOTIF_ID_BASE = 1000
        const val NOTIF_COMPLETED_ID_BASE = 2000

        const val ACTION_START = "com.grkndev.worm.START_DOWNLOAD"
        const val ACTION_CANCEL = "com.grkndev.worm.CANCEL_DOWNLOAD"

        const val EXTRA_JOB_ID = "jobId"
        const val EXTRA_TITLE = "title"
        const val EXTRA_THUMBNAIL = "thumbnail"
        const val EXTRA_API_BASE_URL = "apiBaseUrl"

        val activeJobs = mutableMapOf<String, JobState>()
        var eventCallback: ((String, Map<String, Any>) -> Unit)? = null
    }

    data class JobState(
        val jobId: String,
        val title: String,
        val thumbnailUrl: String,
        var progress: Int = 0,
        var stage: String = "waiting",
        var status: String = "waiting"
    )

    private val serviceScope = CoroutineScope(Dispatchers.IO + SupervisorJob())
    private val jobCoroutines = mutableMapOf<String, Job>()

    // Cached thumbnail bitmaps per job
    private val thumbnailCache = mutableMapOf<String, Bitmap?>()

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        createNotificationChannels()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                val jobId = intent.getStringExtra(EXTRA_JOB_ID) ?: return START_NOT_STICKY
                val title = intent.getStringExtra(EXTRA_TITLE) ?: jobId
                val thumbnail = intent.getStringExtra(EXTRA_THUMBNAIL) ?: ""
                val apiBaseUrl = intent.getStringExtra(EXTRA_API_BASE_URL) ?: return START_NOT_STICKY

                activeJobs[jobId] = JobState(jobId, title, thumbnail)

                startForeground(
                    NOTIF_ID_BASE + jobId.hashCode(),
                    buildProgressNotification(jobId, title, 0, "waiting", null),
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
                )

                startJobCoroutine(jobId, title, thumbnail, apiBaseUrl)
            }
            ACTION_CANCEL -> {
                val jobId = intent.getStringExtra(EXTRA_JOB_ID) ?: return START_NOT_STICKY
                cancelJob(jobId)
            }
        }
        return START_NOT_STICKY
    }

    private fun startJobCoroutine(jobId: String, title: String, thumbnailUrl: String, apiBaseUrl: String) {
        jobCoroutines[jobId] = serviceScope.launch {
            try {
                // Load thumbnail once before polling starts
                thumbnailCache[jobId] = loadBitmap(thumbnailUrl)
                pollJobUntilDone(jobId, title, apiBaseUrl)
            } catch (_: CancellationException) {
            } catch (e: Exception) {
                activeJobs[jobId]?.status = "failed"
                notifyFailed(jobId, e.message ?: "Bilinmeyen hata")
                emitEvent("onDownloadFailed", mapOf("jobId" to jobId, "error" to (e.message ?: "Bilinmeyen hata")))
            } finally {
                thumbnailCache.remove(jobId)
                activeJobs.remove(jobId)
                jobCoroutines.remove(jobId)
                cancelNotification(jobId)
                if (activeJobs.isEmpty()) stopSelf()
            }
        }
    }

    private suspend fun pollJobUntilDone(jobId: String, title: String, apiBaseUrl: String) {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        while (coroutineContext.isActive) {
            val job = fetchJob(apiBaseUrl, jobId)
            val progress = job.optInt("progress", 0)
            val status = job.optString("status", "waiting")
            val stage = job.optString("stage").takeIf { it.isNotEmpty() && it != "waiting" }
                ?: deriveStage(progress, status)
            val downloadToken = job.optString("downloadToken", "")

            activeJobs[jobId]?.apply {
                this.progress = progress
                this.status = status
                this.stage = stage
            }

            nm.notify(
                NOTIF_ID_BASE + jobId.hashCode(),
                buildProgressNotification(jobId, title, progress, stage, thumbnailCache[jobId])
            )

            emitEvent("onDownloadProgress", mapOf("jobId" to jobId, "progress" to progress, "stage" to stage))

            when (status) {
                "completed" -> {
                    if (downloadToken.isNotEmpty()) {
                        val saved = downloadAndSaveFile(apiBaseUrl, downloadToken, title)
                        notifyCompleted(jobId, title, thumbnailCache[jobId])
                        emitEvent("onDownloadCompleted", mapOf("jobId" to jobId, "title" to title, "savedToGallery" to saved))
                    }
                    return
                }
                "failed" -> {
                    val error = job.optString("error", "İndirme başarısız")
                    notifyFailed(jobId, error)
                    emitEvent("onDownloadFailed", mapOf("jobId" to jobId, "error" to error))
                    return
                }
                "cancelled" -> return
            }

            delay(2000)
        }
    }

    private fun buildProgressNotification(
        jobId: String,
        title: String,
        progress: Int,
        stage: String,
        thumbnail: Bitmap?
    ): Notification {
        val stageText = when (stage) {
            "video"   -> "Video indiriliyor"
            "audio"   -> "Ses indiriliyor"
            "merging" -> "Birleştiriliyor"
            "saving"  -> "Kaydediliyor"
            "done"    -> "Tamamlandı"
            else      -> "Başlatılıyor…"
        }

        val cancelPendingIntent = PendingIntent.getService(
            this,
            jobId.hashCode(),
            Intent(this, DownloadForegroundService::class.java).apply {
                action = ACTION_CANCEL
                putExtra(EXTRA_JOB_ID, jobId)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val isIndeterminate = progress == 0 && stage == "waiting"

        return Notification.Builder(this, CHANNEL_PROGRESS_ID)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle(title)
            .setContentText(stageText)
            .setSubText("%$progress")
            .apply { if (thumbnail != null) setLargeIcon(thumbnail) }
            .setProgress(100, progress, isIndeterminate)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(Notification.CATEGORY_PROGRESS)
            .addAction(
                Notification.Action.Builder(null, "İptal", cancelPendingIntent).build()
            )
            .build()
    }

    private fun loadBitmap(url: String): Bitmap? {
        if (url.isBlank()) return null
        return try {
            val conn = URL(url).openConnection() as HttpURLConnection
            conn.connectTimeout = 5000
            conn.readTimeout = 5000
            val bitmap = BitmapFactory.decodeStream(conn.inputStream)
            conn.disconnect()
            bitmap
        } catch (_: Exception) {
            null
        }
    }

    private fun fetchJob(apiBaseUrl: String, jobId: String): JSONObject {
        val conn = (URL("$apiBaseUrl/jobs/$jobId").openConnection() as HttpURLConnection).apply {
            connectTimeout = 10000
            readTimeout = 10000
        }
        return try {
            JSONObject(BufferedReader(InputStreamReader(conn.inputStream)).readText())
        } finally {
            conn.disconnect()
        }
    }

    private fun downloadAndSaveFile(apiBaseUrl: String, downloadToken: String, title: String): Boolean {
        return try {
            val infoConn = URL("$apiBaseUrl/file/$downloadToken/info").openConnection() as HttpURLConnection
            val infoJson = JSONObject(BufferedReader(InputStreamReader(infoConn.inputStream)).readText())
            infoConn.disconnect()

            val fileName = infoJson.optString("fileName", "$title.mp4")
            val mimeType = infoJson.optString("mimeType", "video/mp4")

            val fileConn = (URL("$apiBaseUrl/file/$downloadToken").openConnection() as HttpURLConnection).apply {
                connectTimeout = 30000
                readTimeout = 60000
            }

            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                put(MediaStore.Downloads.MIME_TYPE, mimeType)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }

            val itemUri = contentResolver.insert(
                MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY),
                values
            ) ?: return false

            contentResolver.openOutputStream(itemUri)?.use { output ->
                fileConn.inputStream.use { it.copyTo(output) }
            }
            fileConn.disconnect()

            values.clear()
            values.put(MediaStore.Downloads.IS_PENDING, 0)
            contentResolver.update(itemUri, values, null, null)
            true
        } catch (_: Exception) {
            false
        }
    }

    private fun cancelJob(jobId: String) {
        jobCoroutines[jobId]?.cancel()
        activeJobs.remove(jobId)
        cancelNotification(jobId)
    }

    private fun createNotificationChannels() {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        NotificationChannel(CHANNEL_PROGRESS_ID, "İndirme İlerlemesi", NotificationManager.IMPORTANCE_LOW)
            .also { nm.createNotificationChannel(it) }
        NotificationChannel(CHANNEL_COMPLETED_ID, "İndirme Tamamlandı", NotificationManager.IMPORTANCE_DEFAULT)
            .also { nm.createNotificationChannel(it) }
    }

    private fun notifyCompleted(jobId: String, title: String, thumbnail: Bitmap?) {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(
            NOTIF_COMPLETED_ID_BASE + jobId.hashCode(),
            Notification.Builder(this, CHANNEL_COMPLETED_ID)
                .setSmallIcon(android.R.drawable.stat_sys_download_done)
                .setContentTitle("İndirme tamamlandı")
                .setContentText(title)
                .apply { if (thumbnail != null) setLargeIcon(thumbnail) }
                .setAutoCancel(true)
                .build()
        )
    }

    private fun notifyFailed(jobId: String, error: String) {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(
            NOTIF_COMPLETED_ID_BASE + jobId.hashCode(),
            Notification.Builder(this, CHANNEL_COMPLETED_ID)
                .setSmallIcon(android.R.drawable.stat_notify_error)
                .setContentTitle("İndirme başarısız")
                .setContentText(error)
                .setAutoCancel(true)
                .build()
        )
    }

    private fun cancelNotification(jobId: String) {
        (getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager)
            .cancel(NOTIF_ID_BASE + jobId.hashCode())
    }

    private fun emitEvent(eventName: String, data: Map<String, Any>) {
        eventCallback?.invoke(eventName, data)
    }

    private fun deriveStage(progress: Int, status: String): String {
        if (status == "waiting") return "waiting"
        if (status == "completed") return "done"
        if (progress < 33) return "video"
        if (progress < 66) return "audio"
        if (progress < 90) return "merging"
        return "saving"
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
    }
}
