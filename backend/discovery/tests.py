from django.urls import reverse
from rest_framework.test import APITestCase

from movies.models import Movie, MovieCredit, Person


class CreditSearchTests(APITestCase):
    def setUp(self):
        self.movie = Movie.objects.create(
            title="The Last Kingdom",
            description="A historical drama.",
            status="published",
        )
        person = Person.objects.create(name="Morgan Freeman")
        MovieCredit.objects.create(
            movie=self.movie,
            person=person,
            role="actor",
        )

    def test_global_search_matches_credit_person(self):
        response = self.client.get(
            reverse("global-search"),
            {"q": "Morgan"},
        )

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(
            [movie["id"] for movie in response.data["movies"]],
            [self.movie.pk],
        )

    def test_movie_discovery_search_matches_credit_person(self):
        response = self.client.get(
            reverse("discovery-movies"),
            {"search": "Morgan"},
        )

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            self.movie.pk,
        )
