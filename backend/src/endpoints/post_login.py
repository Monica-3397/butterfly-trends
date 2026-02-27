import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.user import User
from models.user_role import UserRole
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_BAD_REQUEST, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS, HTTP_UNAUTHORIZED
from utils.error import error_response, safe_rollback
from utils.security import verify_password, generate_token

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    """Lambda handler for user login via the User table."""
    logger.info("Received login event: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        # Handle cases where body might be a string or already a dict
        body = event.get('body')
        if not body:
            return error_response('Request body is required', HTTP_BAD_REQUEST)
            
        if isinstance(body, str):
            try:
                request_body = json.loads(body)
            except json.JSONDecodeError:
                return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
        else:
            request_body = body

        username = request_body.get('username', '').strip()
        password = request_body.get('password', '').strip()

        if not username or not password:
            return error_response('Username and password are required', HTTP_BAD_REQUEST)

        logger.info("Attempting login for username: %s", username)
        session = get_db()

        # Query returns a tuple (User object, role string)
        result = session.query(User, UserRole.Name.label('role'))\
            .join(UserRole, User.UserRoleId == UserRole.Id)\
            .filter(User.Username == username).first()

        if not result or not verify_password(password, result[0].Password):
            logger.warning("Login failed for username: %s", username)
            return {
                'statusCode': HTTP_UNAUTHORIZED,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Invalid username or password'})
            }

        user_obj, role_name = result
        
        # Generate JWT Token
        token = generate_token(user_obj.Id, user_obj.Username, role_name)
        
        logger.info("Login successful for user: %s (ID: %s, Role: %s)", username, user_obj.Id, role_name)

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Login successful',
                'token': token,
                'user': {
                    'id': user_obj.Id,
                    'username': user_obj.Username,
                    'name': user_obj.Name,
                    'role': role_name
                }
            })
        }

    except SQLAlchemyError as e:
        logger.error("Database error during login: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error during login: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Unexpected error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
