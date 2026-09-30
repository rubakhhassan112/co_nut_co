import uuid
from pathlib import Path

from django.core.files.storage import default_storage
from PIL import Image
from rest_framework import parsers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from api.permissions import IsStaffOrReadOnly

MAX_UPLOAD_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


class ImageUploadView(APIView):
    """
    POST /api/v1/upload/image/  (multipart/form-data, field name "image")

    Staff-only. Validates the upload is a real image, stores it under
    MEDIA_ROOT/uploads/, and returns its absolute URL - which the inventory
    portal then saves straight into a category/product's `image` field,
    exactly like a pasted image URL would be.
    """
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]
    permission_classes = [IsStaffOrReadOnly]

    def post(self, request):
        upload = request.FILES.get("image")
        if not upload:
            return Response({"detail": "No image file provided."}, status=status.HTTP_400_BAD_REQUEST)
        if upload.content_type not in ALLOWED_CONTENT_TYPES:
            return Response({"detail": "Unsupported image type."}, status=status.HTTP_400_BAD_REQUEST)
        if upload.size > MAX_UPLOAD_SIZE:
            return Response({"detail": "Image must be under 5MB."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            Image.open(upload).verify()
        except Exception:
            return Response({"detail": "File is not a valid image."}, status=status.HTTP_400_BAD_REQUEST)
        upload.seek(0)

        ext = Path(upload.name).suffix.lower() or ".jpg"
        saved_path = default_storage.save(f"uploads/{uuid.uuid4().hex}{ext}", upload)
        url = request.build_absolute_uri(default_storage.url(saved_path))
        return Response({"url": url}, status=status.HTTP_201_CREATED)
