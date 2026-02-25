from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.product import Product
from db_connection.database import get_db, close_db
from utils.constants import CORS_HEADERS, HTTP_CREATED, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST
from utils.error import error_response, safe_rollback

# Configure logger
logger = logging.getLogger()
logger.setLevel(logging.INFO)


def lambda_handler(event, context):
    """ Lambda handler for inserting products via API. """
    logger.info("Received event: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}
    
    session = None
    
    try:
        request_body = json.loads(event.get('body', '{}'))
        logger.info("Parsed request body: %s", request_body)
        
        # Extract product name and created_by from request body
        product_name = request_body.get('name')
        created_by = request_body.get('created_by', 1)
        
        # Validate input
        if not product_name or not isinstance(product_name, str) or len(product_name.strip()) == 0:
            logger.warning("Invalid product name provided: %s", product_name)
            return error_response('Product name is required and must be a non-empty string', HTTP_BAD_REQUEST)
        
        # Get database session
        session = get_db()
        logger.info("Database session established successfully")
        
        # Create product instance
        product = Product(
            Name = product_name.strip(),
            CreatedBy = created_by,
            CreatedDate = datetime.now(),
            UpdatedBy = created_by,
            UpdatedDate = datetime.now(),
            IsDeleted = 0
        )
        logger.debug("Product object created with name: %s", product_name)
        
        # Add and commit to database (insert one at a time)
        session.add(product)
        session.commit()
        
        logger.info("Product '%s' inserted successfully with ID: %s", product_name, product.Id)
        
        return {
            'statusCode': HTTP_CREATED,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Product inserted successfully',
                'product_id': product.Id,
                'product_name': product_name
            })
        }
    
    except json.JSONDecodeError as e:
        logger.error("Invalid JSON in request body: %s", str(e))
        return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
    
    except SQLAlchemyError as e:
        logger.error("Database error occurred while inserting product: %s", str(e), exc_info=True)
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
