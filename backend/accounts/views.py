from rest_framework import generics, permissions
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from content.activity import log_activity
from content.models import ActivityLog

from .models import User
from .serializers import MyTokenObtainPairSerializer, RegisterSerializer, UserSerializer


class IsBootstrapOrAdmin(permissions.BasePermission):
    """Creating portal accounts is owner-only. The very first account may be created by anyone."""

    def has_permission(self, request, view):
        if not User.objects.exists():
            return True
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff and user.is_admin_role)


class RegisterView(generics.CreateAPIView):
    """POST /api/v1/auth/register/ - create an inventory-portal account."""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [IsBootstrapOrAdmin]

    def perform_create(self, serializer):
        super().perform_create(serializer)
        user = serializer.instance
        log_activity(self.request, ActivityLog.ACCOUNT, f'Created {user.role} account "{user.username}"', user.username)


class LoginView(TokenObtainPairView):
    """POST /api/v1/auth/login/ - returns access + refresh JWT tokens."""
    serializer_class = MyTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        try:
            response = super().post(request, *args, **kwargs)
        except (AuthenticationFailed, TokenError):
            log_activity(
                request, ActivityLog.LOGIN_FAILED, "Failed login attempt",
                user=None, username=str(request.data.get("username", ""))[:150],
            )
            raise
        user = User.objects.filter(pk=response.data["user"]["id"]).first()
        if user:
            log_activity(request, ActivityLog.LOGIN, "Logged in", user=user)
        return response


class MeView(APIView):
    """GET /api/v1/auth/me/ - current logged-in staff user's profile."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)
