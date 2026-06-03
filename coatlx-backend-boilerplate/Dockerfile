# Usar imagen base ligera de Python
FROM python:3.11-slim

# Evitar escritura de bytecode y habilitar buffer directo de consola
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Instalar dependencias necesarias del sistema (ej: compiladores y weasyprint)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpango-1.0-0 \
    libharfbuzz0b \
    libpangoft2-1.0-0 \
    libffi-dev \
    libjpeg-dev \
    libopenjp2-7-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Instalar requerimientos
COPY requirements/local.txt ./requirements.txt
COPY requirements/base.txt ./requirements/base.txt
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install --no-cache-dir psycopg2-binary django-storages google-cloud-secret-manager dj-database-url

# Copiar código fuente
COPY . .

# Exponer puerto de Cloud Run
EXPOSE 8080

# Comando de arranque usando Gunicorn
CMD exec gunicorn usuarios.wsgi:application --bind 0.0.0.0:8080 --workers 1 --threads 8 --timeout 0
