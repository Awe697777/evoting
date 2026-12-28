"""gRPC health-check wiring for containerized services.

Usage in a service main:
    server = grpc.aio.server(interceptors=[otel_server_interceptor()])
    add_health_servicer(server, service_names=["voting.ballot.v1.BallotService"])
    await server.start()
"""

from __future__ import annotations

from grpc.aio import Server
from grpc_health.v1 import health, health_pb2, health_pb2_grpc


def add_health_servicer(server: Server, service_names: list[str]) -> health.HealthServicer:
    servicer = health.HealthServicer()
    health_pb2_grpc.add_HealthServicer_to_server(servicer, server)
    servicer.set("", health_pb2.HealthCheckResponse.SERVING)
    for name in service_names:
        servicer.set(name, health_pb2.HealthCheckResponse.SERVING)
    return servicer
