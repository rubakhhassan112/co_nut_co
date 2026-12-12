from rest_framework import permissions


class IsStaffOrReadOnly(permissions.BasePermission):
    """Anyone can read (storefront); only authenticated inventory-portal staff can write."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsStaffOnly(permissions.BasePermission):
    """Endpoint is fully restricted to authenticated staff (e.g. viewing/managing orders)."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsAdminRole(permissions.BasePermission):
    """Owner-level accounts only (role "admin" or superuser), e.g. the activity log."""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff and user.is_admin_role)
