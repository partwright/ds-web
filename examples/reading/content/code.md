## Code and files

A name in a snippet opens its definition, when the explainer's index finds it defined exactly once.
`scaled` and `Square` link here; `area` is a method and stays text.

::cols::
```python
square = Square(side=2)
print(scaled(square).area())
```
::col::
```kotlin
val circle = Circle(radius = 1.0)
Registry.shapes += circle
println(circle.describe() + UNIT)
```
::end::

| File        | Opens as        | Why                                           |
|-------------|-----------------|-----------------------------------------------|
| `areas.csv` | a table         | a chip names a key of the explainer's `files` |
| `shapes.py` | numbered source | the same highlighter as the snippets          |

::more overview::
