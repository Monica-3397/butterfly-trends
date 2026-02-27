from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.inventory import Inventory
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.security import require_auth

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_auth
def lambda_handler(event, context):
    logger.info("Received event for Inventory update: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        inventory_id = event.get('pathParameters', {}).get('id')
        request_body = json.loads(event.get('body', '{}'))
        
        if not inventory_id:
            inventory_id = request_body.get('id')
            
        if not inventory_id:
            return error_response('Inventory ID is required', HTTP_BAD_REQUEST)

        product_id = request_body.get('product_id')
        colour_id = request_body.get('colour_id')
        product_size_id = request_body.get('product_size_id')
        quantity = request_body.get('quantity')
        updated_by = request_body.get('updated_by', 1)
        
        # Validation
        if product_id is None or colour_id is None or product_size_id is None or quantity is None:
            return error_response('product_id, colour_id, product_size_id and quantity are required', HTTP_BAD_REQUEST)
        
        session = get_db()
        
        inventory = session.query(Inventory).filter(Inventory.Id == inventory_id, Inventory.IsDeleted == 0).first()
        
        if not inventory:
            return error_response('Inventory record not found', HTTP_NOT_FOUND)
            
        inventory.ProductId = product_id
        inventory.ColourId = colour_id
        inventory.Product_Size = product_size_id
        inventory.Quantity = quantity
        inventory.UpdatedBy = updated_by
        inventory.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Inventory ID %s updated successfully", inventory_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Inventory updated successfully',
                'id': inventory.Id
            })
        }

    except json.JSONDecodeError:
        return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
    except SQLAlchemyError as e:
        logger.error("DB Error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected Error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
