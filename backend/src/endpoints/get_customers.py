import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.customer import Customer
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.json_serializer import json_serial
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for fetching all customers."""
    logger.info("Received event for GET /customers: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        customers = session.query(Customer).filter(Customer.IsDeleted == 0).order_by(Customer.Id.asc()).all()

        customer_list = [
            {
                'id': c.Id,
                'name': c.Name,
                'email': c.Email,
                'phone': c.Phone,
                'address': c.Address,
                'payment_mode': c.PaymentMode,
                'paid_status': c.PaidStatus,
                'created_at': c.CreatedDate
            }
            for c in customers
        ]

        logger.info("Retrieved %d customers", len(customer_list))

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"customers": customer_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error fetching customers: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
