"""OpenTelemetry bootstrap for gRPC services.

Configure OTLP exporter via OTEL_EXPORTER_OTLP_ENDPOINT.
Vercel gateway: structured JSON logs to stdout (log drain). Do not scrape Prometheus on serverless.
"""

from __future__ import annotations

import os


def configure_otel(service_name: str) -> None:
    """Minimal OTLP bootstrap hook; wire grpc.aio server/client interceptors in service main."""
    endpoint = os.environ.get("OTEL_EXPORTER_OTLP_ENDPOINT")
    if not endpoint:
        return
    # Defer imports so gateway/serverless paths don't pay the cost.
    from opentelemetry import trace
    from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor

    resource = Resource.create({"service.name": service_name})
    provider = TracerProvider(resource=resource)
    provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint=endpoint)))
    trace.set_tracer_provider(provider)
