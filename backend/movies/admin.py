from django.contrib import admin
from .models import (
    Movie,
    Person,
    MovieCredit,
    ProductionCompany,
    MovieProduction,
)


class MovieCreditInline(admin.TabularInline):
    model = MovieCredit
    extra = 1


class MovieProductionInline(admin.TabularInline):
    model = MovieProduction
    extra = 1
    
@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "release_date",
        "category_names",
        "status",
        "home_placement",
        "is_featured",
    )

    list_filter = (
        "status",
        "is_featured",
        "release_date",
        "categories",
        "home_placement",
    )

    search_fields = ("title", "description")

    prepopulated_fields = {"slug": ("title",)}

    filter_horizontal = ("categories", "genres")

    fieldsets = (
        (
            "Movie details",
            {
                "fields": (
                    "title",
                    "description",
                    "release_date",
                    "poster",
                    "categories",
                    "status",
                    "home_placement",
                )
            },
        ),
        (
            "Additional metadata",
            {
                "fields": (
                    "slug",
                    "release_year",
                    "duration",
                    "language",
                    "country",
                    "backdrop",
                    "trailer_url",
                    "genres",
                    "rating",
                    "is_featured",
                )
            },
        ),
    )

    inlines = [MovieCreditInline, MovieProductionInline]

    @admin.display(description="Categories")
    def category_names(self, movie):
        return ", ".join(category.name for category in movie.categories.all())

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related("categories")


@admin.register(Person)
class PersonAdmin(admin.ModelAdmin):

    list_display = ("name", "nationality", "date_of_birth")
    search_fields = ("name", "nationality")


@admin.register(ProductionCompany)
class ProductionCompanyAdmin(admin.ModelAdmin):

    list_display = ("name", "country", "website")
    search_fields = ("name", "country")

