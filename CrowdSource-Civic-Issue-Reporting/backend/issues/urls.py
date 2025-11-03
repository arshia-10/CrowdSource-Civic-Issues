from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import IssueViewSet, RegisterView, CommentListCreateView
from .views import ProfileView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

router = DefaultRouter()
router.register(r'issues', IssueViewSet, basename='issue')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # Comments nested under issues
    path('issues/<int:issue_pk>/comments/', CommentListCreateView.as_view(), name='issue-comments'),
    path('profile/', ProfileView.as_view(), name='profile'),
]
