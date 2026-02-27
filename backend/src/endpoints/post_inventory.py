from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.inventory import Inventory
from db_connection.database import get_db, close_db
from utils.constants import CORS_HEADERS, HTTP_CREATED, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST
from utils.error import error_response, safe_rollback
from utils.security import require_auth

# Configure logger
logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_auth
def lambda_handler(event, context):
    """ Lambda handler for inserting inventory records via API. """
    logger.info("Received event: %s", json.dumps(event))

    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        request_body = json.loads(event.get('body', '{}'))
        logger.info("Parsed request body: %s", request_body)
        
        # Extract fields from request body
        product_id = request_body.get('product_id')
        colour_id = request_body.get('colour_id')
        product_size_id = request_body.get('product_size_id')
        quantity = request_body.get('quantity')
        created_by = request_body.get('created_by', 1)
        
        # Validate input (ensure they are integers and present)
        validation_errors = []
        if product_id is None or not isinstance(product_id, int):
            validation_errors.append("product_id is required and must be an integer")
        if colour_id is None or not isinstance(colour_id, int):
            validation_errors.append("colour_id is required and must be an integer")
        if product_size_id is None or not isinstance(product_size_id, int):
            validation_errors.append("product_size_id is required and must be an integer")
        if quantity is None or not isinstance(quantity, int):
            validation_errors.append("quantity is required and must be an integer")
            
        if validation_errors:
            logger.warning("Validation failed: %s", validation_errors)
            return error_response("; ".join(validation_errors), HTTP_BAD_REQUEST)
        
        # Get database session
        session = get_db()
        logger.info("Database session established successfully")
        
        # Create inventory instance
        # Note: Column names match your model definition (Case Sensitive)
        inventory_item = Inventory(
            ProductId = product_id,
            ColourId = colour_id,
            Product_Size = product_size_id,
            Quantity = quantity,
            CreatedBy = created_by,
            CreatedDate = datetime.now(),
            UpdatedBy = created_by,
            UpdatedDate = datetime.now(),
            IsDeleted = 0
        )
        logger.debug("Inventory object created for Product ID: %s", product_id)
        
        # Add and commit to database
        session.add(inventory_item)
        session.commit()
        
        logger.info("Inventory record inserted successfully with ID: %s", inventory_item.Id)
        
        return {
            'statusCode': HTTP_CREATED,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Inventory record inserted successfully',
                'inventory_id': inventory_item.Id,
                'product_id': product_id,
                'quantity': quantity
            })
        }
    
    except json.JSONDecodeError as e:
        logger.error("Invalid JSON in request body: %s", str(e))
        return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
    
    except SQLAlchemyError as e:
        logger.error("Database error occurred while inserting inventory: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    
    except Exception as e:
        logger.error("Unexpected error occurred: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Unexpected error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    
    finally:
        if session is not None:
            close_db(session)
            logger.debug("Database session closed")