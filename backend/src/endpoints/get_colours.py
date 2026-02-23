from datetime import date, datetime
import json
import logging
from sqlalchemy.exc import SQLAlchemyError
from models.colour import Colour
from db_connection.database import get_db, close_db
from utils.constants import HTTP_OK, HTTP_INTERNAL_SERVER_ERROR, CORS_HEADERS
from utils.error import error_response, safe_rollback

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def json_serial(obj):
    """JSON serializer for objects not serializable by default json code"""
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    raise TypeError ("Type %s not serializable" % type(obj))

def lambda_handler(event, context):
    """Lambda handler for fetching all colours."""
    logger.info("Received event for GET /colours: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    session = None

    try:
        session = get_db()

        colours = session.query(Colour).order_by(Colour.Name.asc()).all()

        colour_list = [
            {
                'id': c.Id,
                'name': c.Name,
                'created_date': c.CreatedDate
            }
            for c in colours
        ]

        logger.info("Retrieved %d colours", len(colour_list))

        return {
            'statusCode': HTTP_OK,
            'headers': CORS_HEADERS,
            'body': json.dumps({"colours": colour_list}, default = json_serial)
        }

    except SQLAlchemyError as e:
        logger.error("Database error fetching colours: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response(f'Database error: {str(e)}', HTTP_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error("Unexpected error: %s", str(e), exc_info=True)
        safe_rollback(session, logger)
        return error_response('An unexpected error occurred', HTTP_INTERNAL_SERVER_ERROR)
    finally:
        if session:
            close_db(session)
