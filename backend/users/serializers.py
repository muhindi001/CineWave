
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.utils.text import slugify

from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):

    username = serializers.CharField(required=False)

    first_name = serializers.CharField(
        required=True,
        allow_blank=False
    )

    last_name = serializers.CharField(
        required=True,
        allow_blank=False
    )

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    password_confirm = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "password_confirm",
        ]

    def validate_email(self, value):
        return value.lower().strip()

    def validate(self, attrs):

        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({
                "password_confirm": "Passwords do not match."
            })

        return attrs

    def create(self, validated_data):

        validated_data.pop("password_confirm")

        password = validated_data.pop("password")

        if not validated_data.get("username"):
            email_name = validated_data["email"].partition("@")[0]
            base_username = (
                slugify(email_name, allow_unicode=True)[:150] or "user"
            )
            username = base_username
            suffix = 1

            while User.objects.filter(username=username).exists():
                suffix_text = str(suffix)
                username = (
                    f"{base_username[:150 - len(suffix_text) - 1]}"
                    f"-{suffix_text}"
                )
                suffix += 1

            validated_data["username"] = username

        user = User(**validated_data)

        user.set_password(password)

        user.save()

        return user


class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "profile_picture",
            "date_of_birth",
            "role",
            "is_verified",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "email",
            "role",
            "is_verified",
            "created_at",
        ]


class ChangePasswordSerializer(serializers.Serializer):

    old_password = serializers.CharField(write_only=True)

    new_password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):

        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs
