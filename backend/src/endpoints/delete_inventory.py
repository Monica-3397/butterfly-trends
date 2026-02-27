import json
import logging
from datetime import datetime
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
    logger.info("Received event for Inventory deletion: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        inventory_id = event.get('pathParameters', {}).get('id')
        
        if not inventory_id:
            try:
                request_body = json.loads(event.get('body', '{}'))
                inventory_id = request_body.get('id')
            except:
                pass
            
        if not inventory_id:
            return error_response('Inventory ID is required', HTTP_BAD_REQUEST)

        session = get_db()
        
        inventory = session.query(Inventory).filter(Inventory.Id == inventory_id, Inventory.IsDeleted == 0).first()
        
        if not inventory:
            return error_response('Inventory record not found', HTTP_NOT_FOUND)
            
        inventory.IsDeleted = 1
        inventory.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Inventory ID %s deleted successfully", inventory_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Inventory deleted successfully',
                'id': inventory_id
            })
        }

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
