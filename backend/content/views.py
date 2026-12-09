from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from api.permissions import IsStaffOrReadOnly

from .models import FAQ, SiteSettings, Testimonial
from .serializers import FAQSerializer, SiteSettingsSerializer, TestimonialSerializer


class TestimonialViewSet(viewsets.ModelViewSet):
    serializer_class = TestimonialSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_queryset(self):
        qs = Testimonial.objects.all()
        is_staff_request = self.request.user and self.request.user.is_authenticated and self.request.user.is_staff
        return qs if is_staff_request else qs.filter(is_published=True)


class FAQViewSet(viewsets.ModelViewSet):
    queryset = FAQ.objects.all()
    serializer_class = FAQSerializer
    permission_classes = [IsStaffOrReadOnly]


class SiteSettingsView(APIView):
    """GET is public (storefront); PATCH/PUT is staff-only (admin dashboard)."""

    permission_classes = [IsStaffOrReadOnly]

    def get(self, request):
        return Response(SiteSettingsSerializer(SiteSettings.load()).data)

    def patch(self, request):
        serializer = SiteSettingsSerializer(SiteSettings.load(), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    put = patch
