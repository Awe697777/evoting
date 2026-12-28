"""Audit / tally logic. Import heavy graph deps lazily inside functions."""


def build_ballot_graph(edges: list[tuple[str, str]]):
    import networkx as nx

    graph = nx.DiGraph()
    graph.add_edges_from(edges)
    return graph
