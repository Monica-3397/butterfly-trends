import json
import logging
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from models.user import User
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_CREATED, HTTP_BAD_REQUEST, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.security import hash_password

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    """Lambda handler for user sign up."""
    logger.info("Received signup event: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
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

        name = request_body.get('name', '').strip()
        username = request_body.get('username', '').strip()
        password = request_body.get('password', '').strip()
        role = request_body.get('role', 'Manager').strip() # Default to Manager

        if not all([name, username, password]):
            return error_response('Name, username, and password are required', HTTP_BAD_REQUEST)

        # Length restrictions
        if len(name) > 50:
            return error_response('Name must be 50 characters or fewer', HTTP_BAD_REQUEST)
        if len(username) > 20:
            return error_response('Username must be 20 characters or fewer', HTTP_BAD_REQUEST)
        if len(password) > 128:
            return error_response('Password is too long', HTTP_BAD_REQUEST)

        session = get_db()

        # Check if username already exists
        existing_user = session.query(User).filter(User.Username == username).first()
        if existing_user:
            return error_response('Username already exists', HTTP_BAD_REQUEST)

        # Map role name to ID (Assuming Admin=1, Manager=2)
        role_id = 1 if role == 'Admin' else 2

        hashed_pwd = hash_password(password)

        new_user = User(
            Name=name,
            Email="",  # Removed email from UI
            Username=username,
            Password=hashed_pwd,
            UserRoleId=role_id,
            CreatedBy=1,
            CreatedDate=datetime.now(),
            UpdatedBy=1,
            UpdatedDate=datetime.now()
        )

        session.add(new_user)
        session.commit()

        logger.info("User created successfully: %s", username)

        return {
            'statusCode': HTTP_CREATED,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'User created successfully',
                'user': {
                    'username': username,
                    'name': name,
                    'role': role
                }
            })
        }

    except SQLAlchemyError as e:
        logger.error("Database error during signup: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error during signup: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Unexpected error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
