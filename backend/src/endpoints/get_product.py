import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.product import Product
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.json_serializer import json_serial
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for fetching all products."""
    logger.info("Received event for GET /products: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        products = session.query(Product).filter(Product.IsDeleted == 0).order_by(Product.Id.asc()).all()

        product_list = [
            {
                'id': p.Id,
                'name': p.Name,
                'created_date': p.CreatedDate
            }
            for p in products
        ]

        logger.info("Retrieved %d products", len(product_list))

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"products": product_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error fetching products: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
