from django.urls import include, path
from rest_framework.routers import SimpleRouter

from .catalog_views import GenreViewSet

router = SimpleRouter()
router.register("genres", GenreViewSet, basename="catalog-genre")

urlpatterns = [
    path("", include(router.urls)),
]
