from django.contrib import admin
from .models import SubtitleTrack, VideoSource, WatchHistory


@admin.register(VideoSource)
class VideoSourceAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "movie",
        "episode",
        "quality",
        "provider",
        "is_active",
        "created_at",
    )

    list_filter = (
        "quality",
        "provider",
        "is_active",
    )

    search_fields = (
        "movie__title",
        "episode__title",
        "provider",
    )


@admin.register(SubtitleTrack)
class SubtitleTrackAdmin(admin.ModelAdmin):
    list_display = (
        "label",
        "language",
        "movie",
        "episode",
        "is_default",
    )

    list_filter = ("language", "is_default")

    search_fields = (
        "label",
        "movie__title",
        "episode__title",
    )

@admin.register(WatchHistory)
class WatchHistoryAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "movie",
        "episode",
        "progress_seconds",
        "completed",
        "last_watched",
    )

    list_filter = (
        "completed",
        "last_watched",
    )

    search_fields = (
        "user__email",
        "movie__title",
        "episode__title",
    )

    readonly_fields = (
        "last_watched",
    )