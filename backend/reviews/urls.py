
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ReviewViewSet, TopRatedContentView


router = DefaultRouter()

router.register(
    r"",
    ReviewViewSet,
    basename="review"
)

urlpatterns = [
    path("top-rated/", TopRatedContentView.as_view(),
         name="top-rated"),

    path("", include(router.urls)),
]
