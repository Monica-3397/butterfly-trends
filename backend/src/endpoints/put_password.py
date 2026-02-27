import json
import logging
import re
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from models.user import User
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_BAD_REQUEST, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS, HTTP_NOT_FOUND
from utils.error import error_response, safe_rollback
from utils.security import hash_password

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def validate_password(password):
    """
    Validate password strength:
    - At least 8 characters
    - Contains lowercase
    - Contains uppercase
    - Contains digits
    - Contains special characters
    """
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r"[a-z]", password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r"\d", password):
        return False, "Password must contain at least one digit"
    
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        return False, "Password must contain at least one special character"
    
    return True, ""

def lambda_handler(event, context):
    """Lambda handler for changing/resetting user password."""
    logger.info("Received password change event")

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    try:
        request_body = json.loads(event.get('body', '{}'))
        username = request_body.get('username', '').strip()
        new_password = request_body.get('password', '').strip()

        if not username or not new_password:
            return error_response('Username and new password are required', HTTP_BAD_REQUEST)

        # Validate password strength
        is_strong, msg = validate_password(new_password)
        if not is_strong:
            return error_response(msg, HTTP_BAD_REQUEST)

        session = get_db()
        user = session.query(User).filter(User.Username == username).first()

        if not user:
            return error_response('User not found', HTTP_NOT_FOUND)

        # Update password
        user.Password = hash_password(new_password)
        user.UpdatedDate = datetime.utcnow()
        
        session.commit()
        logger.info("Password updated successfully for user: %s", username)

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({'message': 'Password updated successfully'})
        }

    except json.JSONDecodeError:
        return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
    except SQLAlchemyError as e:
        logger.error("Database error during password update: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error during password update: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
