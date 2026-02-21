import json
from utils.constants import CORS_HEADERS

def safe_rollback(session, logger):
    """Safely roll back a session if it exists."""
    if session:
        try:
            session.rollback()
            logger.info("Transaction rolled back successfully")
        except Exception as rollback_error:
            logger.error("Error during rollback: %s", str(rollback_error))

def error_response(message: str, status_code: int):
    """Return a standard JSON error response."""
    return {
        'statusCode': status_code,
        'headers': CORS_HEADERS,
        'body': json.dumps({'error': message})
    }