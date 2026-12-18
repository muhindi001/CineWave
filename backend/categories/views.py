
from rest_framework import viewsets

from .models import Category
from .serializers import CategorySerializer
from movies.permissions import IsMovieAdminOrReadOnly, is_movie_admin


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    def get_queryset(self):
        queryset = Category.objects.all()

        if is_movie_admin(self.request.user):
            return queryset

        return queryset.filter(is_active=True)
