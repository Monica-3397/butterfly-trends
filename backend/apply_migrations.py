import os
import sys
import logging
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
# --- PATH FIX START ---
# Get the absolute path of the directory where apply_migrations.py is located
current_dir = os.path.dirname(os.path.abspath(__file__))
# Add that directory to the system path
sys.path.append(current_dir)
# --- PATH FIX END ---
from db_connection.database import _get_engine

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def run_migrations():
    try:
        logger.info("Starting migrations...")
        engine = _get_engine()
        
        folders = ['db/DDL', 'db/DML']
        for folder in folders:
            if not os.path.exists(folder):
                continue
            
            files = sorted([f for f in os.listdir(folder) if f.endswith('.sql')])
            for filename in files:
                filepath = os.path.join(folder, filename)
                logger.info(f"Applying: {filepath}")
                
                with open(filepath, 'r') as f:
                    sql_content = f.read()

                try:
                    with engine.connect() as connection:
                        # Split by semicolon to handle multiple statements
                        for statement in sql_content.split(';'):
                            if statement.strip():
                                connection.execute(text(statement))
                        connection.commit()
                except OperationalError as e:
                    # 1050 is the MySQL error code for "Table already exists"
                    if e.orig.args[0] == 1050:
                        print(f"Table already exists")
                    else:
                        raise e
        logger.info("Migrations finished successfully!")
        
    except OperationalError as e:
        # 1050 is the MySQL error code for "Table already exists"
        if e.orig.args[0] == 1050:
            print(f"Table already exists")
        else:
            logger.error("!!! MIGRATION FAILED !!!")
            logger.error(f"Error Type: {type(e).__name__}")
            logger.error(f"Error Details: {str(e)}")
            sys.exit(1) # This tells CodeBuild to stop the build

        
    except Exception as e:
        logger.error("!!! MIGRATION FAILED !!!")
        logger.error(f"Error Type: {type(e).__name__}")
        logger.error(f"Error Details: {str(e)}")
        sys.exit(1) # This tells CodeBuild to stop the build

if __name__ == "__main__":
    run_migrations()