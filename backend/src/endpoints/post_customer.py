import json
import logging
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from models.customer import Customer
from db_connection.database import get_db, close_db
from utils.constants import HTTP_CREATED, HTTP_BAD_REQUEST, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback
from utils.security import require_admin

logger = logging.getLogger()
logger.setLevel(logging.INFO)

@require_admin
def lambda_handler(event, context):
    """Lambda handler for creating a customer."""
    logger.info("Received event for POST /customer: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        body = event.get('body')
        if not body:
            return error_response('Request body is required', HTTP_BAD_REQUEST)
            
        if isinstance(body, str):
            try:
                request_body = json.loads(body)
            except json.JSONDecodeError:
                return error_response('Invalid JSON in request body', HTTP_BAD_REQUEST)
        else:
            request_body = body

        name = request_body.get('name', '').strip()
        email = request_body.get('email', '').strip()
        phone = request_body.get('phone', '').strip()
        address = request_body.get('address', '').strip()
        payment_mode = request_body.get('payment_mode', 'UPI').strip()
        paid_status = request_body.get('paid_status', 'N').strip()
        created_by = event.get('user', {}).get('user_id', 1)

        if not name or not address:
            return error_response('Name and Address are required', HTTP_BAD_REQUEST)

        # Requirement: either email or phone is required
        if not email and not phone:
            return error_response('Email or Phone is required', HTTP_BAD_REQUEST)

        session = get_db()

        new_customer = Customer(
            Name=name,
            Email=email,
            Phone=phone,
            Address=address,
            PaymentMode=payment_mode,
            PaidStatus=paid_status,
            IsDeleted=0,
            CreatedBy=created_by,
            CreatedDate=datetime.now(),
            UpdatedBy=created_by,
            UpdatedDate=datetime.now()
        )

        session.add(new_customer)
        session.commit()

        logger.info("Customer created successfully with ID: %s", new_customer.Id)

        return {
            'statusCode': HTTP_CREATED,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Customer created successfully',
                'customer_id': new_customer.Id
            })
        }

    except SQLAlchemyError as e:
        logger.error("Database error creating customer: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Unexpected error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
