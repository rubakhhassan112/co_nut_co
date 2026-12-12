from rest_framework import generics, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from api.permissions import IsAdminRole, IsStaffOrReadOnly

from .activity import ActivityLogMixin, diff, log_activity, snapshot
from .models import FAQ, ActivityLog, SiteSettings, Testimonial
from .serializers import ActivityLogSerializer, FAQSerializer, SiteSettingsSerializer, TestimonialSerializer


class TestimonialViewSet(ActivityLogMixin, viewsets.ModelViewSet):
    serializer_class = TestimonialSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_queryset(self):
        qs = Testimonial.objects.all()
        is_staff_request = self.request.user and self.request.user.is_authenticated and self.request.user.is_staff
        return qs if is_staff_request else qs.filter(is_published=True)


class FAQViewSet(ActivityLogMixin, viewsets.ModelViewSet):
    queryset = FAQ.objects.all()
    serializer_class = FAQSerializer
    permission_classes = [IsStaffOrReadOnly]


class SiteSettingsView(APIView):
    """GET is public (storefront); PATCH/PUT is staff-only (admin dashboard)."""

    permission_classes = [IsStaffOrReadOnly]

    def get(self, request):
        return Response(SiteSettingsSerializer(SiteSettings.load()).data)

    def patch(self, request):
        instance = SiteSettings.load()
        before = snapshot(instance)
        serializer = SiteSettingsSerializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        changes = diff(before, snapshot(instance))
        if changes:
            log_activity(request, ActivityLog.SETTINGS, "Changed store settings: " + ", ".join(changes), "Site settings", changes)
        return Response(serializer.data)

    put = patch


class ActivityPagination(PageNumberPagination):
    page_size = 50
    page_size_query_param = "page_size"
    max_page_size = 200


class ActivityLogListView(generics.ListAPIView):
    """GET /api/v1/activity/ - owner-only audit trail. Filter: ?action=<code>&search=<text>"""

    serializer_class = ActivityLogSerializer
    permission_classes = [IsAdminRole]
    pagination_class = ActivityPagination
    filterset_fields = ["action", "username"]
    search_fields = ["username", "summary", "target"]
    queryset = ActivityLog.objects.all()
