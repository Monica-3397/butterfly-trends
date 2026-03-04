import json
import logging
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
from models.customer import Customer
from models.product_order import ProductOrder
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.json_serializer import json_serial
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for fetching customer stats for Product Orders Master view."""
    logger.info("Received event for GET /customers/stats: %s", json.dumps(event))

    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        # Query customers with order count and total quantity (as proxy for value since price is missing)
        results = session.query(
            Customer,
            func.count(ProductOrder.Id).label('order_count'),
            func.sum(ProductOrder.Quantity).label('total_quantity')
        ).outerjoin(ProductOrder, (Customer.Id == ProductOrder.CustomerId) & (ProductOrder.IsDeleted == 0))\
         .filter(Customer.IsDeleted == 0)\
         .group_by(Customer.Id)\
         .order_by(Customer.Id.asc())\
         .all()

        stats_list = [
            {
                'id': r.Customer.Id,
                'name': r.Customer.Name,
                'email': r.Customer.Email,
                'phone': r.Customer.Phone,
                'address': r.Customer.Address,
                'order_count': r.order_count,
                'total_quantity': int(r.total_quantity or 0)
            }
            for r in results
        ]

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"stats": stats_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error in customer stats: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error in customer stats: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
