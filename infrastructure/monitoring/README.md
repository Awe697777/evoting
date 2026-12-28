# Monitoring notes

- Vercel gateway: structured JSON logs (structlog) to stdout; export via log drain.
- gRPC services: OpenTelemetry OTLP exporter to collector (Grafana/Tempo/Prometheus-compatible backend).
- Do not rely on Prometheus scrape endpoints for Vercel serverless functions.
