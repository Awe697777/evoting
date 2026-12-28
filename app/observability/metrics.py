from prometheus_client import CollectorRegistry, Counter, Histogram

# In-process registry. On Vercel do NOT expose a scrape endpoint; push/log metrics to a collector.
registry = CollectorRegistry(auto_describe=True)

http_requests_total = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "path", "status"],
    registry=registry,
)
http_request_duration_seconds = Histogram(
    "http_request_duration_seconds",
    "HTTP request duration in seconds",
    ["method", "path"],
    registry=registry,
)
