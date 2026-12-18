
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from movies.models import Movie
from series.models import Series
from streaming.models import WatchHistory
from streaming.serializers import WatchHistorySerializer
from .models import UserProfile, Favorite
from .serializers import (
    UserProfileSerializer,
    FavoriteSerializer,
)
from .services import get_user_recommendations
from .serializers import RecommendedContentSerializer

class MyProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, _ = UserProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile


class FavoriteListView(generics.ListAPIView):
    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Favorite.objects
            .filter(user=self.request.user)
            .select_related("movie", "series")
            .prefetch_related(
                "movie__categories",
                "movie__genres",
                "series__categories",
                "series__genres",
            )
        )


class ToggleFavoriteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        content_type = request.data.get("content_type")
        content_id = request.data.get("content_id")

        try:
            content_id = int(content_id)
            if content_id <= 0:
                raise ValueError
        except (TypeError, ValueError):
            return Response(
                {"error": "A valid content_id is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if content_type == "movie":
            movie = get_object_or_404(Movie, pk=content_id)

            favorite, created = Favorite.objects.get_or_create(
                user=request.user,
                movie=movie
            )

        elif content_type == "series":
            series = get_object_or_404(Series, pk=content_id)

            favorite, created = Favorite.objects.get_or_create(
                user=request.user,
                series=series
            )

        else:
            return Response(
                {"error": "content_type must be movie or series."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not created:
            favorite.delete()

            return Response({
                "message": "Removed from favorites.",
                "is_favorite": False
            })

        return Response({
            "message": "Added to favorites.",
            "is_favorite": True
        }, status=status.HTTP_201_CREATED)


class RemoveFavoriteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, favorite_id):
        favorite = get_object_or_404(
            Favorite,
            pk=favorite_id,
            user=request.user
        )

        favorite.delete()

        return Response(
            {"message": "Favorite removed."},
            status=status.HTTP_200_OK
        )


class RecommendationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        recommendations = get_user_recommendations(
            request.user,
            limit=12
        )

        return Response({
            "movies": RecommendedContentSerializer(
                recommendations["movies"],
                many=True,
                context={"request": request}
            ).data,

            "series": RecommendedContentSerializer(
                recommendations["series"],
                many=True,
                context={"request": request}
            ).data,
        })
        

class PersonalizedHomeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(
            user=request.user
        )

        recommendations = get_user_recommendations(
            request.user,
            limit=8
        )

        favorites = (
            Favorite.objects
            .filter(user=request.user)
            .select_related("movie", "series")[:8]
        )

        continue_watching = (
            WatchHistory.objects
            .filter(
                user=request.user,
                completed=False,
                position__gt=0
            )
            .exclude(movie__isnull=True, episode__isnull=True)
            .select_related(
                "movie",
                "episode",
                "episode__season",
                "episode__season__series"
            )[:8]
        )

        return Response({
            "profile": UserProfileSerializer(
                profile,
                context={"request": request}
            ).data,

            "recommendations": {
                "movies": RecommendedContentSerializer(
                    recommendations["movies"],
                    many=True,
                    context={"request": request}
                ).data,

                "series": RecommendedContentSerializer(
                    recommendations["series"],
                    many=True,
                    context={"request": request}
                ).data,
            },

            "favorites": FavoriteSerializer(
                favorites,
                many=True,
                context={"request": request}
            ).data,

            "continue_watching": WatchHistorySerializer(
                continue_watching,
                many=True,
                context={"request": request}
            ).data,
        })