// ============================================================
// AI DEBATE CHAMBER - LIVE DEMO SIMULATION
// Topic: "Will Artificial Intelligence Replace Human Jobs?"
// Duration: 5 Minutes Real-Time
// ============================================================

const clock = document.getElementById('clock');
const startBtn = document.getElementById('startBtn');
const feedA = document.getElementById('feedA');
const feedB = document.getElementById('feedB');
const dotA = document.getElementById('dotA');
const dotB = document.getElementById('dotB');
const globalDot = document.getElementById('globalDot');
const statusText = document.getElementById('statusText');
const roundCounter = document.getElementById('roundCounter');
const topicInput = document.getElementById("topicInput");
const displayTopic = document.getElementById("displayTopic");

let timeRemaining = 120; // 2 real minutes (120 seconds)
let timerInterval = null;
let currentRound = 0;

const totalRounds = 10;

// ============================================================
// PREDEFINED DEBATE ARGUMENTS (Real Facts & Figures)
// ============================================================
// ============================================================
// LIVE BACKEND CONFIGURATION
// ============================================================

const API_URL = "http://127.0.0.1:5000/api";

let currentTopic = "";
let lastSpeaker = "";
let advocateText = "";
let challengerText = "";
let debateFinished = false;
// ============================================================
// CLOCK LOGIC (Real 5-minute countdown)
// ============================================================
function formatClock(s) {
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${m}:${sec}`;
}

function startClock() {
    timerInterval = setInterval(() => {
        timeRemaining--;
        clock.textContent = formatClock(timeRemaining);

        if (timeRemaining <= 60) {
            clock.classList.add('danger');
        }

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            clock.textContent = "00:00";
            endDebate();
        }
    }, 1000); // Real 1-second intervals
}

// ============================================================
// MESSAGE RENDERING
// ============================================================
function addMessage(agent, text, round) {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();

    const div = document.createElement('div');
    div.classList.add('msg', agent === 'A' ? 'msg-adv' : 'msg-chal');
    div.innerHTML = `
        <div class="round-tag">Round ${round} · ${agent === 'A' ? 'Advocate' : 'Challenger'}</div>
        <div class="msg-text">${text}</div>
    `;

    const feed = agent === 'A' ? feedA : feedB;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
}

// ============================================================
// TURN SEQUENCER
// ============================================================
function setActive(agent) {
    const feed = agent === 'A' ? feedA : feedB;
    const typingHTML = `<div class="typing-wrapper" id="typingIndicator"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;

    if (agent === 'A') {
        dotA.classList.add('active');
        dotB.classList.remove('active');
        statusText.textContent = `Agent A generating response... (Round ${currentRound + 1})`;
    } else {
        dotB.classList.add('active');
        dotA.classList.remove('active');
        statusText.textContent = `Agent B generating counter-argument... (Round ${currentRound + 1})`;
    }
    
    feed.insertAdjacentHTML('beforeend', typingHTML);
    feed.scrollTop = feed.scrollHeight;
}

// ============================================================
// LIVE API DEBATE ENGINE
// ============================================================

async function callAgent(agent){

    setActive(agent);

    try{

        const response = await fetch(`${API_URL}/debate/next-turn`,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                topic:currentTopic,

                agent:agent

            })

        });

        const data = await response.json();
        if (data.error) {

            alert(data.error);

            return false;

        }
        const typing=document.getElementById("typingIndicator");
        if(typing) typing.remove();

        if(agent==="A"){

            advocateText += "\n" + data.response;

        }else{

            challengerText += "\n" + data.response;

        }

        addMessage(
            agent,
            data.response,
            currentRound + 1
        );

        lastSpeaker = agent;
        dotA.classList.remove("active");
        dotB.classList.remove("active");
        return true;

    }

    catch(err){

        console.error(err);

        statusText.textContent="Backend connection failed.";

        return false;

    }

}

async function playNextRound() {

    if (currentRound >= totalRounds) {

        endDebate();
        return;

    }

    const nextAgent =
        lastSpeaker === "A"
            ? "B"
            : "A";

    const ok = await callAgent(nextAgent);

    if (!ok) return;

    currentRound++;

    roundCounter.textContent =
        `Round ${currentRound} / ${totalRounds}`;

    setTimeout(playNextRound, 3000);

}

// ============================================================
// END DEBATE & SHOW JUDGE
// ============================================================
// ============================================================
// END DEBATE & ML JUDGE
// ============================================================

async function endDebate() {
    if (debateFinished) return;

    debateFinished = true;
    clearInterval(timerInterval);
    const typing = document.getElementById("typingIndicator");
    if (typing) typing.remove();

    dotA.classList.remove("active");
    dotB.classList.remove("active");
    globalDot.classList.remove("live");

    statusText.textContent =
        "Debate concluded. ML Judge evaluating...";

    try {

        const response = await fetch(
            `${API_URL}/machine-learning/evaluate`,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    advocate_text: advocateText,

                    challenger_text: challengerText

                })

            }
        );

        const data = await response.json();

        const scoreA = Number(data.advocate_score).toFixed(2);
        const scoreB = Number(data.challenger_score).toFixed(2);

        document.getElementById("scoreA").textContent =
            scoreA + " / 10";

        document.getElementById("scoreB").textContent =
            scoreB + " / 10";

        document.getElementById("barA").style.width =
            (scoreA * 10) + "%";

        document.getElementById("barB").style.width =
            (scoreB * 10) + "%";

        document.getElementById("verdictBox").innerHTML = `
            <strong>Winner: ${data.winner}</strong>
            <br><br>
            Machine Learning Regression Model successfully
            analyzed both debate transcripts and calculated
            the final persuasiveness scores.
        `;

        document.getElementById("judgeMetrics").innerHTML = `
            <div class="metric">
                <div class="label">Model Used</div>
                <div class="val">RandomForestRegressor</div>
            </div>

            <div class="metric">
                <div class="label">Arguments</div>
                <div class="val">${currentRound * 2}</div>
            </div>

            <div class="metric">
                <div class="label">Rounds</div>
                <div class="val">${currentRound}</div>
            </div>
        `;

        document.getElementById("judgeOverlay").style.display =
            "flex";

        startBtn.disabled = false;
        topicInput.disabled = false;
        startBtn.textContent = "▶ Start Debate";

    }

    catch (err) {

        console.error(err);

        alert("Unable to evaluate debate.");

    }

}

// ============================================================
// INITIALIZATION
// ============================================================
startBtn.addEventListener('click', () => {

    const topic = topicInput.value.trim();

    if (!topic) {
        alert("Please enter a debate topic.");
        return;
    }

    displayTopic.textContent = `"${topic}"`;
    document.getElementById("agentADesc").textContent =
    "Defending the selected topic.";

    document.getElementById("agentBDesc").textContent =
        "Opposing the selected topic.";
    currentTopic = topic;

    advocateText = "";

    challengerText = "";

    currentRound = 0;
    feedA.innerHTML = "";
    feedB.innerHTML = "";

    timeRemaining = 120;
    clock.textContent = "02:00";

    clearInterval(timerInterval);

    debateFinished = false;
    startBtn.disabled = true;
    topicInput.disabled = true;

    startBtn.textContent = "● LIVE";

    globalDot.classList.add("live");

    statusText.textContent =
        "Debate initialized. Agent A is computing opening statement...";

    startClock();

    fetch(`${API_URL}/debate/start`, {

    method: "POST",

    headers: {
        "Content-Type": "application/json"
    },

    body: JSON.stringify({
        topic: currentTopic
    })

})
.then(res => res.json())
.then(data => {

    if (data.error) {
        alert(data.error);
        return;
    }

    advocateText += "\n" + data.message;

    addMessage("A", data.message, 1);

    lastSpeaker = "A";

    currentRound = 1;

    roundCounter.textContent =
        `Round ${currentRound} / ${totalRounds}`;

    setTimeout(playNextRound, 3000);

})
.catch(err => {

    console.error(err);

    alert("Unable to start debate.");

});

});
