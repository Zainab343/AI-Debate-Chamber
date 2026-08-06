// -------------------------------
// AI Debate Chamber Frontend
// -------------------------------

let currentTopic = "";
let lastSpeaker = null;
let lastMessage = "";
let currentRound = 1;

const topicInput = document.getElementById("topicInput");
const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextTurnBtn");
const feedA = document.getElementById("feedA");
const feedB = document.getElementById("feedB");

const displayTopic = document.getElementById("displayTopic");
const networkStatus = document.getElementById("networkStatus");
const statusText = document.getElementById("statusText");
const dotA = document.getElementById("dotA");
const dotB = document.getElementById("dotB");
const globalDot = document.getElementById("globalDot");

const API_URL = "http://127.0.0.1:5000/api/debate";

function toggleTyping(agent, show) {
    const feed = agent === "A" ? feedA : feedB;
    const existing = document.getElementById("typingIndicator");

    if (show) {
        if (!existing) {
            const typingHTML = `
            <div class="typing-wrapper" id="typingIndicator">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>`;

            feed.insertAdjacentHTML("beforeend", typingHTML);
            feed.scrollTop = feed.scrollHeight;
        }
    } else {
        if (existing) existing.remove();
    }
}

function setActive(agent) {

    dotA.classList.remove("active");
    dotB.classList.remove("active");

    if (agent === "A") {
        dotA.classList.add("active");
    } else {
        dotB.classList.add("active");
    }

    statusText.textContent =
        `Waiting for Agent ${agent}... (Round ${currentRound})`;
}

function appendMessage(agent, text, round) {

    toggleTyping(agent, false);

    const div = document.createElement("div");

    div.className =
        `msg ${agent === "A" ? "msg-adv" : "msg-chal"}`;

    div.innerHTML = `
        <div class="round-tag">
            Round ${round} · ${agent === "A" ? "Advocate" : "Challenger"}
        </div>

        <div class="msg-text">
            ${text}
        </div>
    `;

    if (agent === "A") {
        feedA.appendChild(div);
        feedA.scrollTop = feedA.scrollHeight;
    } else {
        feedB.appendChild(div);
        feedB.scrollTop = feedB.scrollHeight;
    }
}

function setProcessingState(isLoading) {

    startBtn.disabled = isLoading;
    nextBtn.disabled = isLoading;
    topicInput.disabled = isLoading;

    if (isLoading) {

        networkStatus.textContent = "COMPUTING";

    } else {

        networkStatus.textContent = "IDLE";

    }
}

// ------------------------------------
// START DEBATE
// ------------------------------------

startBtn.addEventListener("click", async () => {

    currentTopic = topicInput.value.trim();

    if (!currentTopic) {
        alert("Please enter a topic.");
        return;
    }

    feedA.innerHTML = "";
    feedB.innerHTML = "";

    currentRound = 1;

    displayTopic.textContent = `"${currentTopic}"`;

    setProcessingState(true);

    globalDot.classList.add("live");

    setActive("A");

    toggleTyping("A", true);

    try {

        const response = await fetch(`${API_URL}/start`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                topic: currentTopic
            })

        });

        const data = await response.json();

        lastSpeaker = data.agent;

        lastMessage = data.message;

        appendMessage(
            lastSpeaker,
            lastMessage,
            currentRound
        );

    } catch (err) {

        alert("Unable to connect to backend.");

        console.error(err);

    }

    setProcessingState(false);

    dotA.classList.remove("active");

    statusText.textContent =
        "Debate Started";

});

// ------------------------------------
// NEXT TURN
// ------------------------------------

nextBtn.addEventListener("click", async () => {

    const nextAgent =
        lastSpeaker === "A"
            ? "B"
            : "A";

    setProcessingState(true);

    setActive(nextAgent);

    toggleTyping(nextAgent, true);

    try {

        const response = await fetch(`${API_URL}/next-turn`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                topic: currentTopic,

                agent: nextAgent

            })

        });

        const data = await response.json();

        lastSpeaker = data.agent;

        lastMessage = data.response;

        appendMessage(
            lastSpeaker,
            lastMessage,
            currentRound
        );

        if (lastSpeaker === "B") {
            currentRound++;
        }

    } catch (err) {

        alert("Backend Error");

        console.error(err);

    }

    dotA.classList.remove("active");
    dotB.classList.remove("active");

    setProcessingState(false);

    statusText.textContent =
        "Waiting for User";

});