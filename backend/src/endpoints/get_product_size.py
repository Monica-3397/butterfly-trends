import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.product_size import ProductSize
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.json_serializer import json_serial
from utils.security import require_auth

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_auth
def lambda_handler(event, context):
    """Lambda handler for fetching all product sizes."""
    logger.info("Received event for GET /get_product_size: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        sizes = session.query(ProductSize).order_by(ProductSize.Id.asc()).all()

        size_list = [
            {
                'id': s.Id,
                'name': s.Name
            }
            for s in sizes
        ]

        logger.info("Retrieved %d product sizes", len(size_list))

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"product_sizes": size_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error fetching product sizes: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
