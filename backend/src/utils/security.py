import bcrypt
import jwt
import os
from datetime import datetime, timedelta
from functools import wraps
import json
from utils.constants import HTTP_UNAUTHORIZED, HTTP_BAD_REQUEST, CORS_HEADERS

JWT_SECRET = os.environ.get("JWT_SECRET", "bt-secret-key-12345") # In production, set this in Lambda env
JWT_ALGORITHM = "HS256"
TOKEN_EXPIRATION_HOURS = 24

def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify a password against a hash using bcrypt."""
    try:
        return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False

def generate_token(user_id: int, username: str, role: str) -> str:
    """Generate a JWT token for the user."""
    payload = {
        "user_id": user_id,
        "username": username,
        "role": role,
        "exp": datetime.utcnow() + timedelta(hours=TOKEN_EXPIRATION_HOURS),
        "iat": datetime.utcnow()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str):
    """Decode and verify a JWT token."""
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        return None  # Token expired
    except jwt.InvalidTokenError:
        return None  # Invalid token

def require_auth(f):
    """Decorator to require authentication via JWT."""
    @wraps(f)
    def decorated(event, context):
        auth_header = event.get('headers', {}).get('Authorization') or event.get('headers', {}).get('authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return {
                'statusCode': HTTP_UNAUTHORIZED,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Missing or invalid Authorization header'})
            }
        
        token = auth_header.split(' ')[1]
        decoded = decode_token(token)
        if not decoded:
            return {
                'statusCode': HTTP_UNAUTHORIZED,
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Token is invalid or expired'})
            }
        
        # Add user info to event for use in the handler
        event['user'] = decoded
        return f(event, context)
    return decorated

def require_admin(f):
    """Decorator to require Admin role."""
    @require_auth
    @wraps(f)
    def decorated(event, context):
        user = event.get('user', {})
        if user.get('role') != 'Admin':
            return {
                'statusCode': 403, # Forbidden
                'headers': CORS_HEADERS,
                'body': json.dumps({'error': 'Admin access required'})
            }
        return f(event, context)
    return decorated
