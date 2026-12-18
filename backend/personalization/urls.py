from django.urls import path

from .views import (
    MyProfileView,
    FavoriteListView,
    ToggleFavoriteView,
    RemoveFavoriteView,
    RecommendationsView,
    PersonalizedHomeView,
)

urlpatterns = [
    path(
        "profile/",
        MyProfileView.as_view(),
        name="my-profile"
    ),

    path(
        "favorites/",
        FavoriteListView.as_view(),
        name="favorite-list"
    ),

    path(
        "favorites/toggle/",
        ToggleFavoriteView.as_view(),
        name="toggle-favorite"
    ),

    path(
        "favorites/<int:favorite_id>/",
        RemoveFavoriteView.as_view(),
        name="remove-favorite"
    ),

    path(
        "recommendations/",
        RecommendationsView.as_view(),
        name="recommendations"
    ),

    path(
        "home/",
        PersonalizedHomeView.as_view(),
        name="personalized-home"
    ),
]