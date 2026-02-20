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

def ensure_history_table(engine):
    """Creates the migration_history table if it doesn't exist."""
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
    """Checks if a filename exists in the migration_history table."""
    query = text("SELECT 1 FROM migration_history WHERE filename = :filename")
    with engine.connect() as connection:
        result = connection.execute(query, {"filename": filename}).fetchone()
        return result is not None

def mark_as_applied(engine, filename):
    """Records a successful migration in the history table."""
    query = text("INSERT INTO migration_history (filename) VALUES (:filename)")
    with engine.connect() as connection:
        connection.execute(query, {"filename": filename})
        connection.commit()

def run_migrations():
    try:
        logger.info("Starting migrations...")
        engine = _get_engine()
        
        # Ensure tracking table exists
        ensure_history_table(engine)
        
        # Join the current_dir (which is the backend folder) with the db folders
        relative_folders = ['db/DDL', 'db/DML']
        for folder_name in relative_folders:
            # This creates an absolute path like /codebuild/.../backend/db/DDL
            folder = os.path.join(current_dir, folder_name)
            
            if not os.path.exists(folder):
                logger.warning(f"Folder not found: {folder}")
                continue
            
            files = sorted([f for f in os.listdir(folder) if f.endswith('.sql')])
            for filename in files:
                # Use the relative path or just filename as the unique key
                unique_key = os.path.join(folder, filename)
                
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
                            if clean_statement:
                                connection.execute(text(clean_statement))
                        connection.commit()
                    
                    # Log success to DB
                    mark_as_applied(engine, unique_key)

                except OperationalError as e:
                    # 1050 is MySQL for "Table already exists"
                    if e.orig.args[0] == 1050:
                        logger.warning(f"Table in {filename} already exists. Marking as applied to skip next time.")
                        mark_as_applied(engine, unique_key)
                    else:
                        raise e
        
        logger.info("Migrations finished successfully!")
        
    except Exception as e:
        logger.error("!!! MIGRATION FAILED !!!")
        logger.error(f"Error Type: {type(e).__name__}")
        logger.error(f"Error Details: {str(e)}")
        sys.exit(1) # This tells CodeBuild to stop the build

if __name__ == "__main__":
    run_migrations()