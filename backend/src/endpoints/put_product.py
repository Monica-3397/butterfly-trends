from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.product import Product
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, CORS_HEADERS
from utils.error import error_response, safe_rollback

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    logger.info("Received event for Product update: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        product_id = event.get('pathParameters', {}).get('id')
        request_body = json.loads(event.get('body', '{}'))
        
        if not product_id:
            product_id = request_body.get('id')
            
        if not product_id:
            return error_response('Product ID is required', HTTP_BAD_REQUEST)

        product_name = request_body.get('name')
        updated_by = request_body.get('updated_by', 1)
        
        # Validation
        if not product_name or not isinstance(product_name, str):
            return error_response('Product name is required', HTTP_BAD_REQUEST)
        if len(product_name) > 100:
            return error_response('Product name exceeds maximum length of 100 characters', HTTP_BAD_REQUEST)
        
        session = get_db()
        
        product = session.query(Product).filter(Product.Id == product_id, Product.IsDeleted == 0).first()
        
        if not product:
            return error_response('Product not found', HTTP_NOT_FOUND)
            
        product.Name = product_name.strip()
        product.UpdatedBy = updated_by
        product.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Product ID %s updated successfully", product_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Product updated successfully',
                'id': product.Id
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
