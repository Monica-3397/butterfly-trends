import json
import logging
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError
from models.colour import Colour
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, CORS_HEADERS
from utils.error import error_response, safe_rollback

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    logger.info("Received event for Colour deletion: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        # Extract ID from pathParameters
        colour_id = event.get('pathParameters', {}).get('id')
        
        if not colour_id:
            # Fallback to body for some clients
            try:
                request_body = json.loads(event.get('body', '{}'))
                colour_id = request_body.get('id')
            except:
                pass
            
        if not colour_id:
            return error_response('Colour ID is required', HTTP_BAD_REQUEST)

        session = get_db()
        
        # Fetch existing record
        colour = session.query(Colour).filter(Colour.Id == colour_id, Colour.IsDeleted == 0).first()
        
        if not colour:
            return error_response('Colour not found', HTTP_NOT_FOUND)
            
        # Soft delete
        colour.IsDeleted = 1
        colour.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Colour ID %s deleted successfully", colour_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Colour deleted successfully',
                'id': colour_id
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
