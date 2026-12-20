from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from movies.models import Movie
from .models import WatchHistory


class ContinueWatchingViewTests(APITestCase):

    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="viewer",
            email="viewer@example.com",
            password="test-password",
        )
        self.movie = Movie.objects.create(
            title="In-progress movie",
            description="",
            duration=90,
        )
        self.client.force_authenticate(user=self.user)

    def test_returns_incomplete_history_with_card_metadata(self):
        WatchHistory.objects.create(
            user=self.user,
            movie=self.movie,
            progress_seconds=120,
        )

        response = self.client.get("/api/streaming/continue-watching/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["content_type"], "movie")
        self.assertEqual(response.data[0]["content_title"], self.movie.title)
        self.assertEqual(response.data[0]["position"], 120)
        self.assertEqual(response.data[0]["duration"], 90 * 60)
