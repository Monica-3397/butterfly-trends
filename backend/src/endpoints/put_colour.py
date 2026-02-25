from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.colour import Colour
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, CORS_HEADERS
from utils.error import error_response, safe_rollback

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    logger.info("Received event for Colour update: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        # Extract ID from pathParameters or body
        colour_id = event.get('pathParameters', {}).get('id')
        request_body = json.loads(event.get('body', '{}'))
        
        if not colour_id:
            colour_id = request_body.get('id')
            
        if not colour_id:
            return error_response('Colour ID is required', HTTP_BAD_REQUEST)

        colour_name = request_body.get('name')
        updated_by = request_body.get('updated_by', 1)
        
        # Validation
        if not colour_name or not isinstance(colour_name, str):
            return error_response('Colour name is required', HTTP_BAD_REQUEST)
        if len(colour_name) > 10:
            return error_response('Colour name exceeds maximum length of 10 characters', HTTP_BAD_REQUEST)
        
        session = get_db()
        
        # Fetch existing record (not deleted)
        colour = session.query(Colour).filter(Colour.Id == colour_id, Colour.IsDeleted == 0).first()
        
        if not colour:
            return error_response('Colour not found', HTTP_NOT_FOUND)
            
        # Update fields
        colour.Name = colour_name.strip()
        colour.UpdatedBy = updated_by
        colour.UpdatedDate = datetime.now()
        
        session.commit()
        
        logger.info("Colour ID %s updated successfully", colour_id)
        
        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Colour updated successfully',
                'id': colour.Id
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
