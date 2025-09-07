"""Secure database service with SQL injection prevention."""

import duckdb
from typing import Dict, Any, List, Optional
from pathlib import Path
import logging
import os

logger = logging.getLogger(__name__)

# Validate parquet file paths to prevent injection
ALLOWED_PARQUET_FILES = {
    "hospitalization": "clif_hospitalization.parquet",
    "labs": "clif_labs.parquet", 
    "medication_admin_continuous": "clif_medication_admin_continuous.parquet",
    "respiratory_support": "clif_respiratory_support.parquet"
}

# Simple connection
_conn = None
_data_dir = None

def initialize_data_dir(data_dir: str = "../data/parquet"):
    """Initialize and validate data directory."""
    global _data_dir
    data_path = Path(data_dir).resolve()
    
    if not data_path.exists():
        raise ValueError(f"Data directory not found: {data_path}")
    
    # Verify all required parquet files exist
    missing_files = []
    for table, filename in ALLOWED_PARQUET_FILES.items():
        file_path = data_path / filename
        if not file_path.exists():
            missing_files.append(str(file_path))
    
    if missing_files:
        logger.warning(f"Missing parquet files: {missing_files}")
    
    _data_dir = data_path
    logger.info(f"Data directory initialized: {_data_dir}")

def get_conn():
    """Get or create secure DuckDB connection."""
    global _conn
    if not _conn:
        _conn = duckdb.connect(':memory:')
    return _conn

def secure_parquet_path(table: str) -> str:
    """Get validated path to parquet file - prevents path injection."""
    if not _data_dir:
        initialize_data_dir()
    
    if table not in ALLOWED_PARQUET_FILES:
        raise ValueError(f"Invalid table name: {table}. Allowed: {list(ALLOWED_PARQUET_FILES.keys())}")
    
    filename = ALLOWED_PARQUET_FILES[table]
    file_path = _data_dir / filename
    
    # Additional security check - ensure path is within data directory
    try:
        file_path.resolve().relative_to(_data_dir.resolve())
    except ValueError:
        raise ValueError(f"Path traversal detected for table: {table}")
    
    return str(file_path)

def secure_query(sql: str, params: List[Any] = None, allowed_tables: List[str] = None) -> List[Dict[str, Any]]:
    """Execute parameterized query with table validation."""
    try:
        conn = get_conn()
        
        # Validate that only allowed tables are referenced
        if allowed_tables:
            sql_upper = sql.upper()
            for table in ALLOWED_PARQUET_FILES.keys():
                if table.upper() in sql_upper and table not in allowed_tables:
                    raise ValueError(f"Access to table '{table}' not allowed in this query")
        
        result = conn.execute(sql, params or [])
        columns = [desc[0] for desc in result.description]
        rows = result.fetchall()
        return [dict(zip(columns, row)) for row in rows]
    except Exception as e:
        logger.error(f"Secure query failed: {e}")
        raise

# Pre-compiled secure queries with parameterization
SECURE_QUERIES = {
    "get_hospitalization": f"""
        SELECT patient_id, hospitalization_id, admission_dttm, discharge_dttm, 
               age_at_admission, admission_type_category, discharge_category
        FROM read_parquet(?)
        WHERE hospitalization_id = ?
        LIMIT 1
    """,
    
    "get_labs_with_trends": f"""
        WITH recent_labs AS (
            SELECT 
                lab_result_dttm, lab_category, lab_value_numeric, reference_unit,
                LAG(lab_value_numeric) OVER (
                    PARTITION BY lab_category ORDER BY lab_result_dttm
                ) as prev_value
            FROM read_parquet(?)
            WHERE hospitalization_id = ? 
                AND lab_value_numeric IS NOT NULL
                AND lab_category IN ('hemoglobin', 'platelet_count', 'white_blood_cell_count',
                                   'creatinine', 'bun', 'sodium', 'potassium', 'glucose', 'lactate')
            ORDER BY lab_result_dttm DESC
            LIMIT 100
        )
        SELECT lab_result_dttm, lab_category, lab_value_numeric, reference_unit,
               CASE 
                   WHEN prev_value IS NULL THEN 'stable'
                   WHEN lab_value_numeric > prev_value * 1.1 THEN 'up'
                   WHEN lab_value_numeric < prev_value * 0.9 THEN 'down'
                   ELSE 'stable'
               END as trend_direction
        FROM recent_labs
        ORDER BY lab_category, lab_result_dttm DESC
    """,
    
    "get_medications": f"""
        SELECT admin_dttm, med_category, med_group, med_dose, med_dose_unit,
               med_route_category, mar_action_name
        FROM read_parquet(?)
        WHERE hospitalization_id = ?
            AND med_group IN ('vasoactives', 'sedation', 'analgesics')
        ORDER BY admin_dttm DESC
        LIMIT 50
    """,
    
    "get_respiratory": f"""
        SELECT recorded_dttm, device_category, mode_category, 
               fio2_set, peep_set, tidal_volume_set, resp_rate_set
        FROM read_parquet(?)
        WHERE hospitalization_id = ?
        ORDER BY recorded_dttm DESC
        LIMIT 30
    """
}

def execute_secure_query(query_name: str, hospitalization_id: str, table: str) -> List[Dict[str, Any]]:
    """Execute a pre-defined secure query with validation."""
    if query_name not in SECURE_QUERIES:
        raise ValueError(f"Unknown secure query: {query_name}")
    
    parquet_path = secure_parquet_path(table)
    sql = SECURE_QUERIES[query_name]
    
    return secure_query(sql, [parquet_path, hospitalization_id], allowed_tables=[table])