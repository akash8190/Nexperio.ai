from crewai import Agent

travel_agent = Agent(
    role="Travel Planner",
    goal="Plan travel experiences using Xperio",
    backstory="Expert travel AI",
)
