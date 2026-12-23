"""Shapes the example's snippets link into."""

from __future__ import annotations

from dataclasses import dataclass

SCALE = 2


@dataclass(frozen=True)
class Square:
    side: float

    def area(self) -> float:
        return self.side * self.side


def scaled(square: Square) -> Square:
    return Square(square.side * SCALE)
