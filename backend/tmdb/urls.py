
from django.urls import path

from . import views


app_name = "tmdb"

urlpatterns = [

    path(
        "trailers/<str:media_type>/<int:tmdb_id>/",
        views.trailer_list,
        name="trailer-list"
    ),

]
