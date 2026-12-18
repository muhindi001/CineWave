
from rest_framework.pagination import PageNumberPagination


class ReviewPagination(PageNumberPagination):

    # Default reviews per page
    page_size = 10

    # Allow users to change page size
    page_size_query_param = "page_size"

    # Maximum reviews per page
    max_page_size = 50

    # Optional page query parameter
    page_query_param = "page"
