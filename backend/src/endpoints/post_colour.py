from datetime import datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.colour import Colour
from db_connection.database import get_db, close_db
from utils.constants import HTTP_CREATED, HTTP_INTERNAL_SERVER_ERROR, HTTP_BAD_REQUEST, CORS_HEADERS
from utils.error import error_response, safe_rollback

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    logger.info("Received event for Colour insertion: %s", json.dumps(event))
    
    # Handle HTTP OPTIONS method (Preflight request)
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None
    
    try:
        request_body = json.loads(event.get('body', '{}'))
        colour_name = request_body.get('name')
        created_by = request_body.get('created_by', 1)
        
        # Validation: Name is required and max 10 chars
        if not colour_name or not isinstance(colour_name, str):
            return error_response('Colour name is required', HTTP_BAD_REQUEST)
        if len(colour_name) > 10:
            return error_response('Colour name exceeds maximum length of 10 characters', HTTP_BAD_REQUEST)
        
        session = get_db()
        
        new_colour = Colour(
            Name = colour_name.strip(),
            CreatedBy = created_by,
            CreatedDate = datetime.now(),
            UpdatedBy = created_by,
            UpdatedDate = datetime.now(),
            IsDeleted = 0
        )
        
        session.add(new_colour)
        session.commit()
        
        logger.info("Colour '%s' created with ID: %s", colour_name, new_colour.Id)
        
        return {
            'statusCode': HTTP_CREATED,
            'headers': CORS_HEADERS,
            'body': json.dumps({
                'message': 'Colour inserted successfully',
                'colour_id': new_colour.Id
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