#!/bin/bash
set -e

# Start supercronic in the background
supercronic /app/crontab &

# Start uvicorn in the foreground
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
