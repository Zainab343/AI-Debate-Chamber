from google import genai

client = genai.Client(
    api_key="GEMINI_API_KEY"
)

response = client.models.generate_content(
    model="gemini-3.5-flash",
    contents="Reply with exactly: OK"
)

print(response.text)
