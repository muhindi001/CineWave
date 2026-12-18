
from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import (
    RegisterView,
    UserProfileView,
    ChangePasswordView,
    LogoutView,
)

from .views import (
    PasswordResetRequestView,
    PasswordResetConfirmView,
)

urlpatterns = [

    # Registration
    path(
        "register/",
        RegisterView.as_view(),
        name="register"
    ),

    # Login
    path(
        "login/",
        TokenObtainPairView.as_view(),
        name="login"
    ),

    # Refresh JWT
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),

    # User profile
    path(
        "profile/",
        UserProfileView.as_view(),
        name="profile"
    ),

    # Change password
    path(
        "change-password/",
        ChangePasswordView.as_view(),
        name="change_password"
    ),

    # Logout
    path(
        "logout/",
        LogoutView.as_view(),
        name="logout"
    ),
    
    path(
    "password-reset/",
    PasswordResetRequestView.as_view(),
    name="password_reset"
),

path(
    "password-reset/confirm/",
    PasswordResetConfirmView.as_view(),
    name="password_reset_confirm"
),
]
