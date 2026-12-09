FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Bound to localhost only; nginx on the host proxies api.conutandco.com to it.
CMD ["gunicorn", "config.wsgi:application", "--workers", "3", "--bind", "127.0.0.1:8001", "--access-logfile", "-"]
