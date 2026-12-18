from rest_framework import serializers
from .models import SubtitleTrack


class SubtitleTrackSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = SubtitleTrack
        fields = [
            "id",
            "language",
            "label",
            "file_url",
            "is_default",
        ]

    def get_file_url(self, obj):
        request = self.context.get("request")

        if not obj.file:
            return None

        url = obj.file.url

        if request:
            return request.build_absolute_uri(url)

        return url