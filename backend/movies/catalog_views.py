from rest_framework import viewsets

from categories.models import Category, Genre
from categories.serializers import (
    CategorySerializer,
    GenreSerializer,
)
from .permissions import IsMovieAdminOrReadOnly


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    def get_queryset(self):
        queryset = Category.objects.all()

        if not (
            self.request.user.is_authenticated
            and (
                self.request.user.is_staff
                or self.request.user.is_superuser
                or getattr(self.request.user, "role", None) == "admin"
            )
        ):
            queryset = queryset.filter(is_active=True)

        return queryset.order_by("name")


class GenreViewSet(viewsets.ModelViewSet):
    queryset = Genre.objects.all().order_by("name")
    serializer_class = GenreSerializer
    permission_classes = [IsMovieAdminOrReadOnly]