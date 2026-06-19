# Fattoo agent — container image
# Build:  docker build -t fattoo-agent .
# Run:    docker run --rm --env-file backend/.env fattoo-agent --write
# (to push live, mount the repo + git credentials and pass --commit)
FROM python:3.12-slim

WORKDIR /app
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

COPY . .
WORKDIR /app/backend

ENTRYPOINT ["python", "run.py"]
CMD ["--write"]
