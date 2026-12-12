from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.BooleanField(source="is_admin_role", read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role", "is_admin", "phone", "is_active", "date_joined"]
        read_only_fields = ["id", "role", "is_admin", "is_active", "date_joined"]


class RegisterSerializer(serializers.ModelSerializer):
    """
    Signup for the inventory portal.
    First account ever created becomes an admin automatically; every
    account after that is created as plain `staff` (an existing admin
    can promote staff -> admin later via the dashboard / Django admin).
    """

    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "phone", "password"]

    def create(self, validated_data):
        is_first_user = not User.objects.exists()
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.role = User.ROLE_ADMIN if is_first_user else User.ROLE_STAFF
        user.is_staff = True
        user.is_superuser = is_first_user
        user.set_password(password)
        user.save()
        return user


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds user profile info alongside the JWT tokens on login."""

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
