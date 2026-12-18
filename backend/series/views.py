
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import TVSeries, Season, Episode

from .serializers import (
    SeasonSerializer,
    SeasonListSerializer,
    EpisodeSerializer,
    SeriesDetailSerializer,
)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from series.services.tmdb_import import TMDBImportService
from movies.permissions import IsMovieAdmin
from movies.services.tmdb import TMDBService


class TMDBSeriesSearchTestView(APIView):
    def get(self, request):
        query = request.query_params.get("query")
        if not query:
            return Response(
                {"error": "Series search query is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            results = TMDBService().search_series(query)
        except Exception as error:
            return Response(
                {"success": False, "error": str(error)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({
            "success": True,
            "message": "Series search successful.",
            "data": results,
        })


class TMDBSeriesDetailsTestView(APIView):
    def get(self, request, series_id):
        try:
            series = TMDBService().get_series_details(series_id)
        except Exception as error:
            return Response(
                {"success": False, "error": str(error)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({
            "success": True,
            "message": "Series details retrieved successfully.",
            "data": series,
        })


class TMDBSeriesLookupView(APIView):
    permission_classes = [IsMovieAdmin]

    def get(self, request, tmdb_id):
        try:
            series = TMDBService().get_series_details(tmdb_id)
        except Exception as error:
            return Response(
                {"success": False, "error": str(error)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({"success": True, "data": series})


class SeriesDetailView(generics.RetrieveAPIView):
    queryset = TVSeries.objects.filter(is_published=True)
    serializer_class = SeriesDetailSerializer
    permission_classes = [AllowAny]


class SeasonListView(generics.ListAPIView):
    serializer_class = SeasonListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        series_id = self.kwargs["series_id"]

        return Season.objects.filter(
            series_id=series_id,
            is_active=True
        ).order_by("season_number")


class SeasonDetailView(generics.RetrieveAPIView):
    serializer_class = SeasonSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Season.objects.filter(
            is_active=True
        )


class EpisodeListView(generics.ListAPIView):
    serializer_class = EpisodeSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        season_id = self.kwargs["season_id"]

        return Episode.objects.filter(
            season_id=season_id,
            is_published=True
        ).order_by("episode_number")


class EpisodeDetailView(generics.RetrieveAPIView):
    serializer_class = EpisodeSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Episode.objects.filter(
            is_published=True
        )

class TMDBSeriesImportView(APIView):
    """
    Import a complete TV series from TMDB.
    Only administrators can import series.
    """

    permission_classes = [IsMovieAdmin]

    def post(self, request, tmdb_id):

        try:
            importer = TMDBImportService()
            result = importer.import_series(tmdb_id)

            return Response(
                {
                    "success": True,
                    "data": result,
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:
            return Response(
                {
                    "success": False,
                    "error": str(error),
                },
                status=status.HTTP_502_BAD_GATEWAY
            )