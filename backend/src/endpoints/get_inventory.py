import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.inventory import Inventory
from models.colour import Colour
from models.product import Product
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.json_serializer import json_serial

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    """Lambda handler for fetching all inventory."""
    logger.info("Received event for GET /inventory: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        inventory = session.query(Inventory, Product.Name.label('product_name'), Colour.Name.label('colour_name'),).join(Colour, Inventory.ColourId == Colour.Id).join(Product, Inventory.ProductId == Product.Id).filter(Inventory.IsDeleted == 0).order_by(Inventory.Id.desc()).all()

        inventory_list = [
            {
                'id': i.Id,
                'product': i.product_name,
                'colour': i.colour_name,
                'quantity': i.Quantity,
                'updated_date': i.UpdatedDate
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
