from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from rest_framework.test import APIClient, APITestCase
from unittest.mock import patch

from categories.models import Category
from .catalog_views import SeriesViewSet
from .models import CatalogEpisode, CatalogSeason, Series, TVSeries
from .services.tmdb_import import TMDBImportService
from .views import TMDBSeriesImportView


class SeriesCatalogueRouteTests(SimpleTestCase):
    def test_series_catalogue_route_is_owned_by_series_app(self):
        from django.urls import resolve

        match = resolve("/api/series/")
        self.assertIs(match.func.cls, SeriesViewSet)
        self.assertEqual(match.func.actions["get"], "list")
        self.assertEqual(match.func.actions["post"], "create")

    def test_movie_series_route_is_not_registered_under_movies(self):
        from django.urls import Resolver404, resolve

        with self.assertRaises(Resolver404):
            resolve("/api/movies/series/")

    def test_tmdb_import_routes_are_owned_by_series_app(self):
        from django.urls import resolve

        for route in (
            "/api/series/tmdb/import/1396/",
            "/api/tmdb/import/series/1396/",
        ):
            with self.subTest(route=route):
                self.assertIs(resolve(route).func.cls, TMDBSeriesImportView)


class SeriesManagementTests(APITestCase):
    def setUp(self):
        self.admin = get_user_model().objects.create_user(
            username="series-admin",
            email="series-admin@example.com",
            password="test-password",
            role="admin",
        )
        self.client.force_authenticate(user=self.admin)

    def test_admin_can_create_series_with_category_and_seasons(self):
        category = Category.objects.create(name="Drama")

        response = self.client.post(
            reverse("series-list"),
            {
                "title": "The Harbor",
                "description": "A drama about a coastal town.",
                "release_year": 2025,
                "categories": [category.pk],
                "number_of_seasons": 2,
                "production_status": "ongoing",
                "home_placement": "trending_tv",
                "status": "published",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201, response.data)
        series = Series.objects.get(pk=response.data["id"])
        self.assertEqual(series.number_of_seasons, 2)
        self.assertEqual(series.categories.get(), category)
        self.assertEqual(series.production_status, "ongoing")
        self.assertEqual(series.home_placement, "trending_tv")

    def test_cannot_reduce_count_past_season_with_episodes(self):
        series = Series.objects.create(
            title="The Harbor",
            description="A drama about a coastal town.",
            status="published",
        )
        seasons = [
            CatalogSeason.objects.create(series=series, season_number=number)
            for number in (1, 2)
        ]
        CatalogEpisode.objects.create(
            season=seasons[1],
            episode_number=1,
            title="The Storm",
        )

        response = self.client.patch(
            reverse("series-detail", kwargs={"pk": series.pk}),
            {"number_of_seasons": 1},
            format="json",
        )

        self.assertEqual(response.status_code, 400, response.data)
        series.refresh_from_db()
        self.assertEqual(series.number_of_seasons, 2)


class TMDBSeriesImportPermissionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = reverse("tmdb-series-import", kwargs={"tmdb_id": 1396})

    @patch("series.views.TMDBImportService")
    def test_role_admin_can_import_series(self, importer_class):
        admin = get_user_model().objects.create_user(
            username="catalog-admin",
            email="catalog-admin@example.com",
            password="test-password",
            role="admin",
        )
        importer_class.return_value.import_series.return_value = {
            "id": 1,
            "title": "Imported series",
        }
        self.client.force_authenticate(user=admin)

        response = self.client.post(self.url)

        self.assertEqual(response.status_code, 200, response.data)
        importer_class.return_value.import_series.assert_called_once_with(1396)

    def test_regular_user_cannot_import_series(self):
        user = get_user_model().objects.create_user(
            username="catalog-user",
            email="catalog-user@example.com",
            password="test-password",
            role="user",
        )
        self.client.force_authenticate(user=user)

        response = self.client.post(self.url)

        self.assertEqual(response.status_code, 403)


class TMDBSeriesImportServiceTests(APITestCase):
    @patch("series.services.tmdb_import.TMDBService")
    def test_import_saves_tmdb_first_air_date_to_series_date_field(
        self, tmdb_service_class
    ):
        tmdb_service_class.return_value.get_series_details.return_value = {
            "title": "Breaking Bad",
            "overview": "A chemistry teacher turns to crime.",
            "release_date": "2008-01-20",
            "rating": 9.5,
            "status": "Ended",
            "genres": [{"id": 18, "name": "Drama"}],
            "seasons": [
                {
                    "season_number": 1,
                    "name": "Season 1",
                    "overview": "The first season.",
                },
            ],
        }
        tmdb_service_class.return_value.request.return_value = {
            "name": "Season 1",
            "overview": "The first season.",
            "air_date": "2008-01-20",
            "episodes": [
                {
                    "episode_number": 1,
                    "name": "Pilot",
                    "overview": "The series begins.",
                    "runtime": 58,
                    "air_date": "2008-01-20",
                },
            ],
        }

        result = TMDBImportService().import_series(1396)

        imported_series = TVSeries.objects.get(tmdb_id=1396)
        catalogue_series = Series.objects.get(tmdb_id=1396)
        self.assertEqual(result["title"], "Breaking Bad")
        self.assertEqual(str(imported_series.first_air_date), "2008-01-20")
        self.assertEqual(str(imported_series.rating), "9.5")
        self.assertEqual(result["series_id"], catalogue_series.pk)
        self.assertEqual(catalogue_series.status, "published")
        self.assertEqual(catalogue_series.release_year, 2008)
        self.assertEqual(str(catalogue_series.rating), "9.5")
        self.assertEqual(catalogue_series.production_status, "completed")
        self.assertEqual(catalogue_series.genres.get().name, "Drama")

        catalog_season = CatalogSeason.objects.get(series=catalogue_series)
        catalog_episode = CatalogEpisode.objects.get(season=catalog_season)
        self.assertEqual(catalog_episode.title, "Pilot")
        self.assertEqual(catalog_episode.duration, 58)

        response = self.client.get(reverse("series-list"))
        self.assertEqual(response.status_code, 200, response.data)
        results = (
            response.data["results"]
            if isinstance(response.data, dict) and "results" in response.data
            else response.data
        )
        self.assertIn(catalogue_series.pk, [item["id"] for item in results])
