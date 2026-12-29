from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("shop.urls")),
    path("", TemplateView.as_view(template_name="index.html"), name="home"),
    path("adding/", TemplateView.as_view(template_name="addingPage.html"), name="adding"),
    path("payment/", TemplateView.as_view(template_name="paymentPage.html"), name="payment"),
]
