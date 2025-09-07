"""Input validation schemas for API parameters."""

from pydantic import BaseModel, Field, validator
import re

class HospitalizationIdParams(BaseModel):
    """Validation for hospitalization ID parameter."""
    hospitalization_id: str = Field(
        ...,
        min_length=1,
        max_length=50,
        description="Hospitalization ID from CLIF data"
    )
    
    @validator('hospitalization_id')
    def validate_hospitalization_id(cls, v):
        """Validate hospitalization ID format."""
        # Allow alphanumeric characters, underscores, and hyphens only
        if not re.match(r'^[a-zA-Z0-9_-]+$', v):
            raise ValueError('Hospitalization ID must contain only alphanumeric characters, underscores, and hyphens')
        return v

class TimeRangeParams(BaseModel):
    """Validation for time range parameter."""
    hours: int = Field(
        default=24,
        ge=1,
        le=168,  # Max 1 week
        description="Number of hours to look back"
    )

class CacheParams(BaseModel):
    """Validation for cache operation parameters."""
    cache_type: str = Field(
        default="all",
        pattern=r'^(all|hospitalization|labs|medications|respiratory)$',
        description="Type of cache to clear"
    )