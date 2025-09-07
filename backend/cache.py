"""Thread-safe TTL caching system for ICU Dashboard."""

import time
import threading
from typing import Dict, Any, Optional, Callable
from functools import wraps
import logging

logger = logging.getLogger(__name__)

class TTLCache:
    """Thread-safe cache with TTL (Time To Live) support."""
    
    def __init__(self, max_size: int = 256, default_ttl: int = 300):
        self.max_size = max_size
        self.default_ttl = default_ttl
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._lock = threading.RLock()
        self._stats = {
            'hits': 0,
            'misses': 0,
            'size': 0
        }
    
    def get(self, key: str) -> Optional[Any]:
        """Get value from cache if not expired."""
        with self._lock:
            if key not in self._cache:
                self._stats['misses'] += 1
                return None
            
            entry = self._cache[key]
            current_time = time.time()
            
            if current_time > entry['expires_at']:
                del self._cache[key]
                self._stats['size'] -= 1
                self._stats['misses'] += 1
                return None
            
            self._stats['hits'] += 1
            return entry['value']
    
    def set(self, key: str, value: Any, ttl: Optional[int] = None) -> None:
        """Set value in cache with TTL."""
        with self._lock:
            # Clean expired entries if cache is full
            if len(self._cache) >= self.max_size:
                self._cleanup_expired()
                
                # If still full, remove oldest entries
                if len(self._cache) >= self.max_size:
                    oldest_key = min(self._cache.keys(), 
                                   key=lambda k: self._cache[k]['created_at'])
                    del self._cache[oldest_key]
                    self._stats['size'] -= 1
            
            ttl = ttl or self.default_ttl
            current_time = time.time()
            
            self._cache[key] = {
                'value': value,
                'created_at': current_time,
                'expires_at': current_time + ttl
            }
            self._stats['size'] = len(self._cache)
    
    def clear(self) -> None:
        """Clear all cache entries."""
        with self._lock:
            self._cache.clear()
            self._stats['size'] = 0
    
    def _cleanup_expired(self) -> None:
        """Remove expired entries (internal use only)."""
        current_time = time.time()
        expired_keys = [
            key for key, entry in self._cache.items()
            if current_time > entry['expires_at']
        ]
        
        for key in expired_keys:
            del self._cache[key]
        
        if expired_keys:
            self._stats['size'] = len(self._cache)
            logger.debug(f"Cleaned up {len(expired_keys)} expired cache entries")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics."""
        with self._lock:
            total_requests = self._stats['hits'] + self._stats['misses']
            hit_rate = (self._stats['hits'] / total_requests * 100) if total_requests > 0 else 0
            
            return {
                'size': self._stats['size'],
                'max_size': self.max_size,
                'hits': self._stats['hits'],
                'misses': self._stats['misses'],
                'hit_rate': round(hit_rate, 2)
            }

# Cache instances for different data types
hospitalization_cache = TTLCache(max_size=128, default_ttl=300)  # 5 minutes
labs_cache = TTLCache(max_size=256, default_ttl=300)
medications_cache = TTLCache(max_size=256, default_ttl=300)
respiratory_cache = TTLCache(max_size=256, default_ttl=300)

def ttl_cached(cache: TTLCache, ttl: Optional[int] = None):
    """Decorator for TTL caching functions."""
    def decorator(func: Callable):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Create cache key from function name and arguments
            key = f"{func.__name__}:{':'.join(str(arg) for arg in args)}"
            
            # Try to get from cache first
            result = cache.get(key)
            if result is not None:
                return result
            
            # Not in cache, execute function
            try:
                result = func(*args, **kwargs)
                cache.set(key, result, ttl)
                return result
            except Exception as e:
                logger.error(f"Error executing cached function {func.__name__}: {e}")
                raise
        
        # Add cache management methods
        wrapper.cache_clear = cache.clear
        wrapper.cache_stats = cache.get_stats
        
        return wrapper
    return decorator