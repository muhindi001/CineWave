from django.test import TestCase
from django.urls import reverse

from .models import User
from .serializers import RegisterSerializer


class UserRoleAdminTests(TestCase):
    def test_role_is_editable_only_on_user_detail_page(self):
        admin_user = User.objects.create_superuser(
            username="site-admin",
            email="admin@example.com",
            password="test-password",
        )
        regular_user = User.objects.create_user(
            username="regular-user",
            email="user@example.com",
            password="test-password",
        )
        self.client.force_login(admin_user)

        self.assertEqual(regular_user.role, "user")

        list_response = self.client.get(
            reverse("admin:users_user_changelist")
        )
        self.assertNotContains(list_response, 'name="form-0-role"')

        detail_response = self.client.get(
            reverse(
                "admin:users_user_change",
                kwargs={"object_id": regular_user.pk},
            )
        )
        self.assertContains(detail_response, 'name="role"')
        self.assertContains(detail_response, 'value="admin"')


class RegisterSerializerTests(TestCase):
    def test_registration_generates_username_from_email(self):
        registration_data = {
            "email": "new-user@example.com",
            "first_name": "New",
            "last_name": "User",
            "password": "SecurePassword!2026",
            "password_confirm": "SecurePassword!2026",
        }

        serializer = RegisterSerializer(data=registration_data)

        self.assertTrue(serializer.is_valid(), serializer.errors)
        user = serializer.save()

        self.assertEqual(user.username, "new-user")
        self.assertEqual(user.first_name, "New")
        self.assertEqual(user.last_name, "User")

    def test_generated_username_gets_suffix_when_already_taken(self):
        User.objects.create_user(
            username="new-user",
            email="existing@example.com",
            password="SecurePassword!2026",
        )
        registration_data = {
            "email": "new-user@example.com",
            "first_name": "New",
            "last_name": "User",
            "password": "SecurePassword!2026",
            "password_confirm": "SecurePassword!2026",
        }

        serializer = RegisterSerializer(data=registration_data)

        self.assertTrue(serializer.is_valid(), serializer.errors)
        user = serializer.save()

        self.assertEqual(user.username, "new-user-1")

    def test_first_and_last_name_are_required(self):
        registration_data = {
            "username": "new-user",
            "email": "new-user@example.com",
            "password": "SecurePassword!2026",
            "password_confirm": "SecurePassword!2026",
            "first_name": "New",
            "last_name": "User",
        }

        for field in ("first_name", "last_name"):
            with self.subTest(field=field):
                data = registration_data.copy()
                data.pop(field)

                serializer = RegisterSerializer(data=data)

                self.assertFalse(serializer.is_valid())
                self.assertIn(field, serializer.errors)
