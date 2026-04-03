def zero_shot(task: dict) -> str:
    return f"{task['description']}\n\n{task['input']}"


def few_shot(task: dict) -> str:
    examples = _get_examples(task)
    return (
        f"{task['description']}\n\n"
        f"{examples}\n\n"
        f"Now do the same:\n{task['input']}"
    )


def chain_of_thought(task: dict) -> str:
    return (
        f"{task['description']}\n\n"
        f"{task['input']}\n\n"
        "Let's think step by step before giving the final answer."
    )


def react(task: dict) -> str:
    return (
        f"{task['description']}\n\n"
        f"{task['input']}\n\n"
        "Use the following format:\n"
        "Thought: what you are thinking\n"
        "Action: what you decide to do\n"
        "Observation: what you notice from the input\n"
        "Answer: your final response"
    )


def _get_examples(task: dict) -> str:
    """Hard-coded few-shot examples per task type."""
    examples_map = {
        "summarize": (
            "Example 1:\n"
            "Input: The Eiffel Tower was built in 1889 as the entrance arch for the 1889 World's Fair...\n"
            "Output: The Eiffel Tower, built in 1889, served as the entrance to the World's Fair and became Paris's most iconic landmark.\n\n"
            "Example 2:\n"
            "Input: Photosynthesis is the process by which plants use sunlight, water and CO2 to produce oxygen and energy...\n"
            "Output: Photosynthesis is how plants convert sunlight, water, and CO2 into energy and oxygen."
        ),
        "qa": (
            "Example 1:\n"
            "Q: Why is the sky blue?\n"
            "A: The sky is blue because air molecules scatter short-wavelength blue light more than other colors.\n\n"
            "Example 2:\n"
            "Q: What is gravity?\n"
            "A: Gravity is a fundamental force that attracts objects with mass toward each other."
        ),
        "sentiment": (
            "Example 1:\n"
            "Text: 'The food was cold and the waiter was rude.'\n"
            "Label: Negative. Both the food quality and service were poor.\n\n"
            "Example 2:\n"
            "Text: 'Delivery was fast and the product exceeded expectations!'\n"
            "Label: Positive. Fast delivery and high product quality indicate strong satisfaction."
        ),
        "custom": (
            "Example 1:\n"
            "Concept: What is the internet?\n"
            "Explanation: The internet is like a giant library where all the computers in the world are connected, and you can share books, pictures, and messages instantly.\n\n"
            "Example 2:\n"
            "Concept: What is gravity?\n"
            "Explanation: Gravity is like an invisible magnet inside the Earth that pulls everything down toward the ground so we don't float away."
        ),
    }
    # match by checking task description keywords
    for key in examples_map:
        if key in task["description"].lower() or key in task.get("input", "").lower():
            return examples_map[key]
    return examples_map["custom"]
