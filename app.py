from flask import Flask, request, jsonify
from flask_cors import CORS

from services.aiService import DebateConductor
from services.mlJudge import DebateRegressionJudge

app = Flask(__name__)
CORS(app)

# ---------------------------------------
# Initialize Services
# ---------------------------------------
conductor = DebateConductor()
ml_judge = DebateRegressionJudge()
# Train ML model when the server starts
try:
    print("Training ML Judge...")
    ml_judge.train_model("historical_debates.csv")
    print("✅ ML Judge Ready")
except Exception as e:
    print("❌ ML Training Error:", e)

@app.route("/")
def home():
    return "AI Debate Chamber Backend is running!"


# ---------------------------------------
# Start Debate
# ---------------------------------------
@app.route("/api/debate/start", methods=["POST"])
def start_debate():
    try:
        data = request.get_json()

        topic = data.get("topic")

        if not topic:
            return jsonify({"error": "Topic is required"}), 400

        # Reset previous debate
        conductor.debate_history = []

        first_response = conductor.generate_agent_a_response(topic)

        return jsonify({
            "status": "active",
            "topic": topic,
            "agent": "A",
            "message": first_response
        })

    except Exception as e:
        import traceback
        traceback.print_exc()   
        return jsonify({"error": str(e)}), 500


# ---------------------------------------
# Next Turn
# ---------------------------------------
@app.route("/api/debate/next-turn", methods=["POST"])
def next_turn():
    try:
        data = request.get_json()

        topic = data.get("topic")
        agent = data.get("agent")

        if not topic:
            return jsonify({"error": "Topic is required"}), 400

        if agent == "A":
            response = conductor.generate_agent_a_response(topic)
        else:
            response = conductor.generate_agent_b_response(topic)

        return jsonify({
            "agent": agent,
            "response": response
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------------------
# Train ML Judge
# ---------------------------------------
@app.route("/api/machine-learning/train", methods=["POST"])
def trigger_training():
    try:
        metrics = ml_judge.train_model("historical_debates.csv")

        return jsonify({
            "status": "Training Completed",
            "metrics": metrics
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------------------
# Evaluate Debate
# ---------------------------------------
@app.route("/api/machine-learning/evaluate", methods=["POST"])
def evaluate_debate():
    try:
        data = request.get_json()

        advocate_text = data.get("advocate_text")
        challenger_text = data.get("challenger_text")

        advocate_score = ml_judge.predict_score(advocate_text)
        challenger_score = ml_judge.predict_score(challenger_text)

        winner = (
            "Advocate"
            if advocate_score > challenger_score
            else "Challenger"
        )

        return jsonify({
            "winner": winner,
            "advocate_score": advocate_score,
            "challenger_score": challenger_score
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------------------
# Run Server
# ---------------------------------------
if __name__ == "__main__":
    print("🚀 AI Server running on http://127.0.0.1:5000")
    print("🤖 Using Google Gemini API")
    app.run(debug=True, use_reloader=False, port=5000)