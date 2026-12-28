FROM python:3.12-slim
WORKDIR /srv
COPY pyproject.toml uv.lock ./
RUN pip install --no-cache-dir uv && uv sync --frozen --no-dev
COPY . .
# Example: run a gRPC service entrypoint (to be implemented).
CMD ["uv", "run", "python", "-m", "backend.ballots.service"]
