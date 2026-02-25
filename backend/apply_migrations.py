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

# MySQL Error Codes to gracefully ignore during migrations
# 1050: Table already exists
# 1060: Column already exists
# 1061: Duplicate key name (Index/Foreign Key already exists)
# 1062: Duplicate entry (DML level)
IGNORABLE_MYSQL_ERRORS = [1050, 1060, 1061, 1062]

def ensure_history_table(engine):
    """Creates the Migration_History table if it doesn't exist."""
    query = text("""
        CREATE TABLE IF NOT EXISTS Migration_History (
            id INT AUTO_INCREMENT PRIMARY KEY,
            filename VARCHAR(255) UNIQUE NOT NULL,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    with engine.connect() as connection:
        connection.execute(query)
        connection.commit()

def is_already_applied(engine, filename):
    """Checks if a filename exists in the Migration_History table."""
    query = text("SELECT 1 FROM Migration_History WHERE filename = :filename")
    with engine.connect() as connection:
        result = connection.execute(query, {"filename": filename}).fetchone()
        return result is not None

def mark_as_applied(engine, filename):
    """Records a successful migration in the history table."""
    query = text("INSERT INTO Migration_History (filename) VALUES (:filename)")
    with engine.connect() as connection:
        connection.execute(query, {"filename": filename})
        connection.commit()

def run_migrations():
    try:
        logger.info("Starting migrations...")
        engine = _get_engine()
        
        # Ensure tracking table exists
        ensure_history_table(engine)
        
        folders = ['db/DDL', 'db/DML']
        for folder in folders:
            if not os.path.exists(folder):
                logger.warning(f"Folder not found: {folder}")
                continue
            
            files = sorted([f for f in os.listdir(folder) if f.endswith('.sql')])
            for filename in files:
                # Use the relative path or just filename as the unique key
                # Normalize path separators to forward slashes for cross-OS consistency
                unique_key = os.path.join(folder, filename).replace('\\', '/')
                
                # Check if already executed
                if is_already_applied(engine, unique_key):
                    logger.info(f"Skipping (Already Applied): {unique_key}")
                    continue

                filepath = os.path.join(folder, filename)
                logger.info(f"Applying: {filepath}")
                
                with open(filepath, 'r') as f:
                    sql_content = f.read()

                try:
                    with engine.connect() as connection:
                        # Split by semicolon to handle multiple statements
                        # Note: This is a basic split; it may struggle with semicolons inside strings
                        for statement in sql_content.split(';'):
                            clean_statement = statement.strip()
                            if not clean_statement:
                                continue
                                
                            try:
                                connection.execute(text(clean_statement))
                            except OperationalError as e:
                                error_code = e.orig.args[0]
                                if error_code in IGNORABLE_MYSQL_ERRORS:
                                    logger.warning(f"Statement in {filename} skipped: MySQL Error {error_code} (Object already exists).")
                                else:
                                    # Real error, re-raise to stop migration
                                    raise e
                        
                        connection.commit()
                    
                    # Log success to DB only if the whole file (or ignorable parts) finished
                    mark_as_applied(engine, unique_key)

                except Exception as e:
                    # If we reach here, it's a non-ignorable error
                    raise e
        
        logger.info("Migrations finished successfully!")
        
    except Exception as e:
        logger.error("!!! MIGRATION FAILED !!!")
        logger.error(f"Error Type: {type(e).__name__}")
        logger.error(f"Error Details: {str(e)}")
        sys.exit(1) # This tells CodeBuild to stop the build

if __name__ == "__main__":
    run_migrations()