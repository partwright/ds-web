"""What the pole forbids, for the specimen's source link to open."""

RULES = {"sitting": "bench", "ball games": "lawn", "dogs": "lawn"}


def enforceable(rule: str, street: set[str]) -> bool:
    """A rule binds only while the thing it applies to is still there."""
    return RULES[rule] in street


def honest(street: set[str]) -> list[str]:
    return [rule for rule in RULES if enforceable(rule, street)]
