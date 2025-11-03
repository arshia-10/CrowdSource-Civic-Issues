from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Issue, Comment, UserProfile


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = (
            'phone', 'aadhaar', 'address_line1', 'address_line2', 'city', 'state',
            'pin_code', 'occupation', 'date_of_birth', 'profile_image', 'verified',
            'notifications_enabled', 'email_updates', 'sms_alerts', 'language', 'theme'
        )


class ProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile that combines User and UserProfile models.
    """
    name = serializers.CharField(write_only=True, required=False)
    full_name = serializers.SerializerMethodField(read_only=True)
    profile = UserProfileSerializer(required=False)

    class Meta:
        model = User
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name', 
            'name', 'full_name', 'profile'
        )
        read_only_fields = ('id', 'username', 'full_name')

    def get_full_name(self, obj):
        parts = [p for p in (obj.first_name or '', obj.last_name or '') if p]
        return ' '.join(parts)

    def update(self, instance, validated_data):
        # Handle profile data
        profile_data = validated_data.pop('profile', {})
        if hasattr(instance, 'profile'):
            profile_serializer = UserProfileSerializer(instance.profile, data=profile_data, partial=True)
        else:
            profile_serializer = UserProfileSerializer(data=profile_data)
        
        if profile_serializer.is_valid():
            profile = profile_serializer.save(user=instance)
        
        # Handle single `name` field if provided
        name = validated_data.pop('name', None)
        if name:
            name = name.strip()
            parts = name.split(' ', 1)
            instance.first_name = parts[0]
            instance.last_name = parts[1] if len(parts) > 1 else ''

        # Standard fields
        instance.email = validated_data.get('email', instance.email)
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.save()
        return instance


class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ('id', 'user', 'text', 'created_at')


class IssueSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    comments = CommentSerializer(many=True, read_only=True)

    class Meta:
        model = Issue
        fields = (
            'id', 'user', 'title', 'description', 'category', 'image',
            'latitude', 'longitude', 'status', 'created_at', 'updated_at', 'comments'
        )
