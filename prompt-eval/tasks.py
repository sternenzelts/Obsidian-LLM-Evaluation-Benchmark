TASKS = {
    "summarize": {
        "description": "Summarize the following text in 2-3 sentences.",
        "input": (
            "The James Webb Space Telescope, launched in December 2021, is the most powerful "
            "space telescope ever built. It observes in infrared light, allowing it to see "
            "through dust clouds and observe some of the earliest galaxies in the universe. "
            "Its first images, released in 2022, revealed unprecedented detail of distant "
            "nebulae, exoplanet atmospheres, and galaxy clusters billions of light-years away."
        ),
        "reference": (
            "The James Webb Space Telescope, launched in 2021, is the most powerful space "
            "telescope ever built, observing in infrared to see through dust and study early "
            "galaxies. Its 2022 images showed remarkable detail of nebulae, exoplanets, and "
            "distant galaxy clusters."
        ),
    },
    "qa": {
        "description": "Answer the following question accurately and concisely.",
        "input": "What causes seasons on Earth?",
        "reference": (
            "Seasons on Earth are caused by the tilt of Earth's axis (about 23.5 degrees) "
            "relative to its orbit around the Sun. This tilt means different hemispheres "
            "receive more direct sunlight at different times of the year, not Earth's "
            "distance from the Sun."
        ),
    },
    "sentiment": {
        "description": (
            "Classify the sentiment of the following text as Positive, Negative, or Neutral. "
            "Provide the label and a one-sentence explanation."
        ),
        "input": (
            "The product arrived two days late and the packaging was damaged, but the item "
            "itself worked perfectly and customer support resolved my complaint immediately."
        ),
        "reference": (
            "Neutral. The review contains both negative elements (late delivery, damaged "
            "packaging) and positive elements (working product, good support), resulting "
            "in a mixed overall sentiment."
        ),
    },
    "custom": {
        "description": "Explain the following concept to a 10-year-old.",
        "input": "What is machine learning?",
        "reference": (
            "Machine learning is when a computer learns from examples instead of being told "
            "exact rules. You show it thousands of pictures of cats and dogs, and it figures "
            "out on its own what makes a cat a cat. The more examples it sees, the better it "
            "gets at guessing correctly."
        ),
    },
}
