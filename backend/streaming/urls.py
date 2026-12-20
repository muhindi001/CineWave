from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .advanced_views import PlaybackMetadataView

from .views import (
    VideoSourceViewSet,
    PlaybackView,
    WatchHistoryViewSet,
    ContinueWatchingView,
)


router = DefaultRouter()

router.register(
    "sources",
    VideoSourceViewSet,
    basename="video-source",
)

router.register(
    "history",
    WatchHistoryViewSet,
    basename="watch-history",
)


urlpatterns = [
    path(
        "continue-watching/",
        ContinueWatchingView.as_view(),
        name="continue-watching",
    ),
    path("", include(router.urls)),
    path("playback/", PlaybackView.as_view(), name="playback"),
    path("metadata/<str:content_type>/<int:content_id>/", PlaybackMetadataView.as_view(), name="playback-metadata"),
]