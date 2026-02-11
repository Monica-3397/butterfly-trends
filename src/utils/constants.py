import json

# HTTP Status Codes
HTTP_OK = 200
HTTP_CREATED = 201
HTTP_BAD_REQUEST = 400
HTTP_INTERNAL_SERVER_ERROR = 500


def error_response(message: str, status_code: int):
    """Return a standard JSON error response."""
    return {
        'statusCode': status_code,
        'body': json.dumps({'error': message})
    }
