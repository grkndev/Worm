package com.grkndev.wormdownloadservice

import android.content.Context
import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WormDownloadServiceModule : Module() {

    override fun definition() = ModuleDefinition {
        Name("WormDownloadService")

        Events("onDownloadProgress", "onDownloadCompleted", "onDownloadFailed")

        OnCreate {
            // Register service callback to forward events to JS
            DownloadForegroundService.eventCallback = { eventName, data ->
                sendEvent(eventName, data)
            }
        }

        OnDestroy {
            DownloadForegroundService.eventCallback = null
        }

        Function("startBackgroundJob") { jobId: String, title: String, thumbnail: String, apiBaseUrl: String ->
            val context = appContext.reactContext ?: return@Function
            val intent = Intent(context, DownloadForegroundService::class.java).apply {
                action = DownloadForegroundService.ACTION_START
                putExtra(DownloadForegroundService.EXTRA_JOB_ID, jobId)
                putExtra(DownloadForegroundService.EXTRA_TITLE, title)
                putExtra(DownloadForegroundService.EXTRA_THUMBNAIL, thumbnail)
                putExtra(DownloadForegroundService.EXTRA_API_BASE_URL, apiBaseUrl)
            }
            context.startForegroundService(intent)
        }

        Function("cancelBackgroundJob") { jobId: String ->
            val context = appContext.reactContext ?: return@Function
            val intent = Intent(context, DownloadForegroundService::class.java).apply {
                action = DownloadForegroundService.ACTION_CANCEL
                putExtra(DownloadForegroundService.EXTRA_JOB_ID, jobId)
            }
            context.startService(intent)
        }

        AsyncFunction("getActiveBackgroundJobs") {
            DownloadForegroundService.activeJobs.values.map { state ->
                mapOf(
                    "jobId" to state.jobId,
                    "title" to state.title,
                    "progress" to state.progress,
                    "stage" to state.stage,
                    "status" to state.status
                )
            }
        }
    }
}
