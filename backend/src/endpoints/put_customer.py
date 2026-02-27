import json
import logging
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from models.customer import Customer
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for updating a customer."""
    logger.info("Received event for PUT /customer: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        customer_id = event.get('pathParameters', {}).get('id')
        body = event.get('body')
        if not body:
            return error_response('Request body is required', HTTP_BAD_REQUEST)
            
        if isinstance(body, str):
            request_body = json.loads(body)
        else:
            request_body = body

        if not customer_id:
            customer_id = request_body.get('id')
            
        if not customer_id:
            return error_response('Customer ID is required', HTTP_BAD_REQUEST)

        name = request_body.get('name', '').strip()
        email = request_body.get('email', '').strip()
        phone = request_body.get('phone', '').strip()
        address = request_body.get('address', '').strip()
        payment_mode = request_body.get('payment_mode', '').strip()
        paid_status = request_body.get('paid_status', '').strip()
        updated_by = event.get('user', {}).get('user_id', 1)

        if not name or not address:
            return error_response('Name and Address are required', HTTP_BAD_REQUEST)
        
        if not email and not phone:
            return error_response('Email or Phone is required', HTTP_BAD_REQUEST)

        session = get_db()
        
        customer = session.query(Customer).filter(Customer.Id == customer_id, Customer.IsDeleted == 0).first()
        
        if not customer:
            return error_response('Customer not found', HTTP_NOT_FOUND)
            
        customer.Name = name
        customer.Email = email
        customer.Phone = phone
        customer.Address = address
        if payment_mode: customer.PaymentMode = payment_mode
        if paid_status: customer.PaidStatus = paid_status
        customer.UpdatedBy = updated_by
        customer.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Customer ID %s updated successfully", customer_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Customer updated successfully',
                'id': customer_id
            })
        }

    except SQLAlchemyError as e:
        logger.error("DB Error updating customer: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected Error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Unexpected error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
