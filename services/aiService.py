from google import genai
import traceback
import time


class DebateConductor:
    def __init__(self):
        self.debate_history = []

        self.client = genai.Client(
            api_key="Your_gemini_APIKEY"
        )

        self.model = "gemini-3.5-flash-lite"

    def _generate(self, prompt):
        """Generate Gemini response with one retry on 503."""

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )
            return response.text

        except Exception as e:

            # Retry once if Gemini is temporarily overloaded
            if "503" in str(e):
                print("Gemini busy. Retrying in 5 seconds...")
                time.sleep(5)

                response = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt
                )
                return response.text

            raise e

    def generate_agent_a_response(self, topic):

        # Keep only last 4 messages
        history = "\n".join(self.debate_history[-4:])

        prompt = f"""
You are Agent A in an AI debate.

Your role is to SUPPORT the following topic.

Topic:
{topic}

Previous Debate:
{history}

Respond in 120 words or less with strong logical arguments.
"""

        try:

            result = self._generate(prompt)

            self.debate_history.append("Agent A: " + result)

            return result

        except Exception as e:
            traceback.print_exc()
            return f"Gemini Error: {type(e).__name__}: {e}"

    def generate_agent_b_response(self, topic):

        history = "\n".join(self.debate_history[-4:])

        prompt = f"""
You are Agent B in an AI debate.

Your role is to OPPOSE the following topic.

Topic:
{topic}

Previous Debate:
{history}

Respond in 120 words or less with logical counterarguments.
"""

        try:

            print("===== GEMINI REQUEST =====")
            print("Topic:", topic)
            print("History:", history)

            result = self._generate(prompt)

            self.debate_history.append("Agent B: " + result)

            return result

        except Exception as e:
            traceback.print_exc()
            return f"Gemini Error: {type(e).__name__}: {e}"
