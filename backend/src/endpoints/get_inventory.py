import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.inventory import Inventory
from models.colour import Colour
from models.product import Product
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
    """Lambda handler for fetching all inventory."""
    logger.info("Received event for GET /inventory: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        inventory = session.query(
            Inventory, 
            Product.Name.label('product_name'), 
            Colour.Name.label('colour_name'),
            ProductSize.Name.label('size_name')
        ).join(Colour, Inventory.ColourId == Colour.Id)\
         .join(Product, Inventory.ProductId == Product.Id)\
         .join(ProductSize, Inventory.Product_Size == ProductSize.Id)\
         .filter(Inventory.IsDeleted == 0)\
         .order_by(Inventory.Id.asc())\
         .all()

        inventory_list = [
            {
                'id': i.Inventory.Id,
                'product': i.product_name,
                'colour': i.colour_name,
                'size': i.size_name,
                'product_id': i.Inventory.ProductId,
                'colour_id': i.Inventory.ColourId,
                'product_size_id': i.Inventory.Product_Size,
                'quantity': i.Inventory.Quantity,
                'updated_date': i.Inventory.UpdatedDate
            }
            for i in inventory
        ]

        logger.info("Retrieved %d inventory", len(inventory_list))

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"inventory": inventory_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error fetching inventory: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
