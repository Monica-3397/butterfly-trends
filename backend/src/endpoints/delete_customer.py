import json
import logging
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from models.customer import Customer
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for soft-deleting a customer."""
    logger.info("Received event for Customer deletion: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        customer_id = event.get('pathParameters', {}).get('id')
        updated_by = event.get('user', {}).get('user_id', 1)
        
        if not customer_id:
            try:
                request_body = json.loads(event.get('body', '{}'))
                customer_id = request_body.get('id')
            except:
                pass
            
        if not customer_id:
            return error_response('Customer ID is required', HTTP_BAD_REQUEST)

        session = get_db()
        
        customer = session.query(Customer).filter(Customer.Id == customer_id, Customer.IsDeleted == 0).first()
        
        if not customer:
            return error_response('Customer not found', HTTP_NOT_FOUND)
            
        customer.IsDeleted = 1
        customer.UpdatedBy = updated_by
        customer.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Customer ID %s soft-deleted successfully", customer_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Customer deleted successfully',
                'id': customer_id
            })
        }

    except SQLAlchemyError as e:
        logger.error("DB Error deleting customer: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected Error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
