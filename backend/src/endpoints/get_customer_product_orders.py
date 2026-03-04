import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.product_order import ProductOrder
from models.product import Product
from models.colour import Colour
from models.product_size import ProductSize
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.json_serializer import json_serial
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for fetching orders for a specific customer."""
    logger.info("Received event for GET /customer/orders: %s", json.dumps(event))

    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        customer_id = event.get('pathParameters', {}).get('id')
        if not customer_id:
            return error_response('Customer ID is required', 400)

        session = get_db()

        orders = session.query(
            ProductOrder, 
            Product.Name.label('product_name'),
            Colour.Name.label('colour_name'),
            ProductSize.Name.label('size_name')
        ).join(Product, ProductOrder.ProductId == Product.Id)\
         .outerjoin(Colour, ProductOrder.ColourId == Colour.Id)\
         .outerjoin(ProductSize, ProductOrder.ProductSizeId == ProductSize.Id)\
         .filter(ProductOrder.CustomerId == customer_id, ProductOrder.IsDeleted == 0)\
         .order_by(ProductOrder.Id.desc())\
         .all()

        order_list = [
            {
                'id': o.ProductOrder.Id,
                'product_id': o.ProductOrder.ProductId,
                'product_name': o.product_name,
                'colour_id': o.ProductOrder.ColourId,
                'colour_name': o.colour_name,
                'size_id': o.ProductOrder.ProductSizeId,
                'size_name': o.size_name,
                'quantity': o.ProductOrder.Quantity,
                'custom_message': o.ProductOrder.CustomMessage,
                'created_date': o.ProductOrder.CreatedDate
            }
            for o in orders
        ]

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"orders": order_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error fetching customer orders: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
