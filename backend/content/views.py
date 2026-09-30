from rest_framework import viewsets

from api.permissions import IsStaffOrReadOnly

from .models import FAQ, Testimonial
from .serializers import FAQSerializer, TestimonialSerializer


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
