from django.contrib import admin

from .models import UserProfile, Favorite


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "display_name",
        "created_at",
    )

    search_fields = (
        "user__username",
        "user__email",
        "display_name",
    )


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "movie",
        "series",
        "created_at",
    )

    list_filter = ("created_at",)

    search_fields = (
        "user__username",
        "movie__title",
        "series__title",
    )