import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.user import User
from models.user_role import UserRole
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_BAD_REQUEST, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS, HTTP_UNAUTHORIZED
from utils.error import error_response, safe_rollback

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
        request_body = json.loads(event.get('body', '{}'))
        username = request_body.get('username', '').strip()
        password = request_body.get('password', '').strip()

        if not username or not password:
            return {
                'statusCode': HTTP_BAD_REQUEST,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Username and password are required'})
            }

        session = get_db()

        user = session.query(User, UserRole.Name.label('role')).filter(
            User.Username == username,
            User.Password == password
        ).join(UserRole, User.UserRoleId == UserRole.Id).first()

        if not user:
            logger.warning("Login failed for username: %s", username)
            return {
                'statusCode': HTTP_UNAUTHORIZED,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Invalid username or password'})
            }
        
        logger.info("Login successful for user: %s (ID: %s)", username, user.Id)

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Login successful',
                'user_id': user.Id,
                'username': user.Username,
                'name': user.Name,
                'role': user.role
            })
        }

    except json.JSONDecodeError:
        return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
    except SQLAlchemyError as e:
        logger.error("Database error during login: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error during login: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
