from django.contrib.auth import get_user_model
from django.test import TestCase

from categories.models import Category, Genre
from movies.models import Movie
from series.models import Series
from .models import Favorite
from .serializers import RecommendedContentSerializer
from .services import get_user_recommendations


class RecommendedContentSerializerTests(TestCase):
    def test_movie_recommendations_include_rating_and_taxonomy(self):
        category = Category.objects.create(name="Drama")
        genre = Genre.objects.create(name="Action")
        movie = Movie.objects.create(
            title="Recommended movie",
            description="A recommended action movie.",
            rating=8.5,
            release_year=2020,
        )
        movie.categories.add(category)
        movie.genres.add(genre)

        data = RecommendedContentSerializer(movie).data

        self.assertEqual(data["rating"], 8.5)
        self.assertEqual(data["release_year"], 2020)
        self.assertEqual(data["category_details"], [
            {"id": category.id, "name": "Drama"},
        ])
        self.assertEqual(data["genre_details"], [
            {"id": genre.id, "name": "Action"},
        ])


class ManualHomePlacementTests(TestCase):
    def test_recommended_placement_is_pinned_for_every_user(self):
        user = get_user_model().objects.create_user(
            username="viewer",
            email="viewer@example.com",
            password="test-password",
        )
        pinned_movie = Movie.objects.create(
            title="Pinned movie",
            description="A manually recommended movie.",
            status="published",
            home_placement="recommended",
        )
        trending_movie = Movie.objects.create(
            title="Trending movie",
            description="A movie assigned to another section.",
            status="published",
            home_placement="trending_movie",
        )
        trending_and_recommended_movie = Movie.objects.create(
            title="Trending and recommended movie",
            description="A movie assigned to both sections.",
            status="published",
            home_placement="trending_and_recommended",
        )
        automatic_movie = Movie.objects.create(
            title="Automatic movie",
            description="An automatically recommended movie.",
            status="published",
            home_placement="",
        )
        pinned_series = Series.objects.create(
            title="Pinned series",
            description="A manually recommended series.",
            status="published",
            home_placement="recommended",
        )
        tv_series = Series.objects.create(
            title="Trending series",
            description="A series assigned to another section.",
            status="published",
            home_placement="trending_tv",
        )
        automatic_series = Series.objects.create(
            title="Automatic series",
            description="An automatically recommended series.",
            status="published",
        )
        Favorite.objects.create(user=user, movie=pinned_movie)

        recommendations = get_user_recommendations(user, limit=10)

        self.assertIn(pinned_movie, recommendations["movies"])
        self.assertIn(
            trending_and_recommended_movie,
            recommendations["movies"],
        )
        self.assertIn(automatic_movie, recommendations["movies"])
        self.assertNotIn(trending_movie, recommendations["movies"])
        self.assertIn(pinned_series, recommendations["series"])
        self.assertIn(automatic_series, recommendations["series"])
        self.assertNotIn(tv_series, recommendations["series"])
