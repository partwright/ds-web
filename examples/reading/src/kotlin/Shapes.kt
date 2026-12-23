package example.shapes

/** Shapes the example's snippets link into. */
sealed interface Shape {
    fun area(): Double
}

data class Circle(val radius: Double) : Shape {
    override fun area(): Double = Math.PI * radius * radius
}

object Registry {
    val shapes = mutableListOf<Shape>()
}

fun Shape.describe(): String = "${this::class.simpleName}: ${area()}"

const val UNIT = "cm"
