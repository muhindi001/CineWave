from rest_framework.permissions import BasePermission
from movies.permissions import is_movie_admin


class IsAuthenticatedStreamingAdminOrReadOnly(BasePermission):
    """
    Authenticated users can read streaming records.
    Only administrators can create, edit or delete video sources.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True

        return is_movie_admin(request.user)