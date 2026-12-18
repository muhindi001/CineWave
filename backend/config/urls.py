"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from movies.views import TMDBMovieImportView

urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/auth/token/", TokenObtainPairView.as_view()),
    path("api/auth/token/refresh/", TokenRefreshView.as_view()),
    path(
        "api/tmdb/import/movie/<int:tmdb_id>/",
        TMDBMovieImportView.as_view(),
        name="tmdb-movie-import-legacy",
    ),
    
    path("api/", include("series.urls")),
    path("api/tmdb/", include("tmdb.urls")),

    path("api/users/", include("users.urls")),
    path("api/movies/", include("movies.urls")),
    path("api/", include("movies.catalog_urls")),
    path("api/discovery/",include("discovery.urls")),
    path("api/categories/", include("categories.urls")),
    path("api/streaming/", include("streaming.urls")),
    path("api/reviews/", include("reviews.urls")),
    path("api/watchlist/", include("watchlist.urls")),
     path("api/personalization/", include("personalization.urls")),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
