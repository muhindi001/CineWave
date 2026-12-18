from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from personalization.models import UserProfile


class Command(BaseCommand):
    help = "Create profiles for users who do not have one."

    def handle(self, *args, **options):
        User = get_user_model()
        created = 0

        for user in User.objects.iterator():
            _, was_created = UserProfile.objects.get_or_create(
                user=user
            )
            if was_created:
                created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Created {created} user profiles."
            )
        )