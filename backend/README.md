# Backend

Backend API and services for resume_ai.

## Structure

- `src/api/` — HTTP API routes and handlers
- `src/services/` — business logic
- `src/models/` — data models
- `src/config/` — application configuration
- `tests/` — unit and integration tests

## Development

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Testing

```bash
pytest tests
```

## Docker

```bash
docker build -t resume-ai-backend .
```
