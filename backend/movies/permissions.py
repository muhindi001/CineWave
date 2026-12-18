from rest_framework.permissions import BasePermission, SAFE_METHODS


def is_movie_admin(user):
    return (
        user.is_authenticated
        and (
            user.is_staff
            or user.is_superuser
            or getattr(user, "role", None) == "admin"
        )
    )


class IsMovieAdminOrReadOnly(BasePermission):
    """
    Anyone can read permitted movie data.
    Only administrators can create, update or delete movies.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return is_movie_admin(request.user)


class IsMovieAdmin(BasePermission):
    """Allow write operations only for CineWave administrators."""

    def has_permission(self, request, view):
        return is_movie_admin(request.user)