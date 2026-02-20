from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.order import Order
from db_connection.database import get_db, close_db
from utils.constants import CORS_HEADERS, HTTP_CREATED, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST
from utils.error import error_response, safe_rollback

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    logger.info("Received event for Order insertion: %s", json.dumps(event))

    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        request_body = json.loads(event.get('body', '{}'))
        
        product_id = request_body.get('product_id')
        quantity = request_body.get('quantity')
        custom_message = request_body.get('custom_message', '')
        created_by = request_body.get('created_by', 1)
        
        # Validation
        errors = []
        if not isinstance(product_id, int):
            errors.append("product_id must be an integer")
        if not isinstance(quantity, int) or quantity <= 0:
            errors.append("quantity must be an integer greater than 0")
        if custom_message and len(custom_message) > 150:
            errors.append("custom_message exceeds 150 characters")
            
        if errors:
            return error_response("; ".join(errors), HTTP_BAD_REQUEST)
        
        session = get_db()
        
        new_order = Order(
            ProductId = product_id,
            Quantity = quantity,
            CustomMessage = custom_message,
            CreatedBy = created_by,
            CreatedDate = datetime.now(),
            UpdatedBy = created_by,
            UpdatedDate = datetime.now()
        )
        
        session.add(new_order)
        session.commit()
        
        logger.info("Order created successfully with ID: %s", new_order.Id)
        
        return {
            'statusCode': HTTP_CREATED,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Order created successfully',
                'order_id': new_order.Id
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