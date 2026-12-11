/* Project Milestone 3 - External JavaScript
   Handles mobile navigation menu toggling across all pages and
   runs the 10-minute timer, grading, feedback, and reset on quiz.html. */

// Correct answers for the 10-question HTTP assessment
const answerKey = {
    q1: ["http", "hypertext transfer protocol"],
    q2: ["udp", "quic"],
    q3: "HTTP/0.9",
    q4: "no-memory",
    q5: "4xx",
    q6: "multiplexing",
    q7: "TLS",
    q8: "user-agent",
    q9: ["cookies", "jwt", "url-params"],
    q10: ["keep-alive", "host-header"]
};

// Timer state (10 minutes = 600 seconds)
const QUIZ_DURATION_SECONDS = 600;
let totalSeconds = QUIZ_DURATION_SECONDS;
let timerInterval = null;
let secondsElapsed = 0;

// Toggle mobile navigation drawer on small screens
function initMobileMenu() {
    const toggleBtn = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("main-nav");

    if (!toggleBtn || !navMenu) {
        return;
    }

    toggleBtn.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
}

// Start or resume the countdown timer
function startTimer() {
    const timerDisplay = document.getElementById("timer-display");
    if (!timerDisplay) {
        return;
    }

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (totalSeconds <= 0) {
            clearInterval(timerInterval);
            alert("Time's up! Submitting your quiz automatically.");
            gradeQuiz(true);
            return;
        }

        totalSeconds--;
        secondsElapsed++;

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        timerDisplay.textContent = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    }, 1000);
}

// Convert elapsed seconds into a readable summary string
function getFormattedTime(totalSecs) {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins} minutes and ${secs} seconds`;
}

// Check multi-select checkboxes against expected values (exact set match)
function isExactSelection(nameAttr, expectedValues) {
    const checkedValues = Array.from(
        document.querySelectorAll(`input[name="${nameAttr}"]:checked`)
    ).map((el) => el.value);

    return (
        checkedValues.length === expectedValues.length &&
        expectedValues.every((val) => checkedValues.includes(val))
    );
}

// Grade all 10 quiz questions and render pass/fail summary
function gradeQuiz(_isTimeout = false) {
    clearInterval(timerInterval);

    let score = 0;
    const totalQuestions = 10;

    // Q1: Fill-in-the-blank text input
    const q1Input = document.getElementById("q1");
    const q1Val = q1Input ? q1Input.value.trim().toLowerCase() : "";
    const q1Correct = answerKey.q1.some((ans) => q1Val.includes(ans));
    if (q1Correct) score++;
    showFeedback("q1", q1Correct, "Correct answer: Hypertext Transfer Protocol (HTTP).");

    // Q2: Fill-in-the-blank text input
    const q2Input = document.getElementById("q2");
    const q2Val = q2Input ? q2Input.value.trim().toLowerCase() : "";
    const q2Correct = answerKey.q2.some((ans) => q2Val === ans);
    if (q2Correct) score++;
    showFeedback("q2", q2Correct, "Correct answer: UDP (used by QUIC in HTTP/3).");

    // Q3-Q8: Single-choice radio buttons
    for (let i = 3; i <= 8; i++) {
        const qId = `q${i}`;
        const selectedRadio = document.querySelector(`input[name="${qId}"]:checked`);
        const isCorrect = Boolean(selectedRadio && selectedRadio.value === answerKey[qId]);
        if (isCorrect) score++;
        showFeedback(qId, isCorrect, `Correct answer was: <strong>${answerKey[qId]}</strong>`);
    }

    // Q9-Q10: Multi-selection checkboxes
    const q9Correct = isExactSelection("q9", answerKey.q9);
    if (q9Correct) score++;
    showFeedback(
        "q9",
        q9Correct,
        "Correct choices: Browser Cookies, JSON Web Tokens (JWT), and URL Query Parameters."
    );

    const q10Correct = isExactSelection("q10", answerKey.q10);
    if (q10Correct) score++;
    showFeedback(
        "q10",
        q10Correct,
        "Correct choices: Persistent Keep-Alive Connections and Host Headers."
    );

    // 70% passing threshold (7 out of 10)
    const percentage = (score / totalQuestions) * 100;
    const passed = score >= 7;
    const timeSpentStr = getFormattedTime(secondsElapsed);

    const resultsBox = document.getElementById("quiz-results");
    if (resultsBox) {
        resultsBox.style.display = "block";
        resultsBox.className = passed ? "result-pass" : "result-fail";
        resultsBox.innerHTML = `
            <h2 style="margin-top: 0; color: ${passed ? "#27ae60" : "#e74c3c"};">
                Result: ${passed ? "PASSED" : "FAILED"}
            </h2>
            <p><strong>Total Score:</strong> ${score} / ${totalQuestions} (${percentage}%)</p>
            <p><strong>Passing Requirement:</strong> 70% or higher</p>
            <p><strong>Time Spent:</strong> ${timeSpentStr}</p>
            <p><em>Review your individual question feedback highlighted below.</em></p>
        `;
        resultsBox.scrollIntoView({ behavior: "smooth" });
    }

    const submitBtn = document.getElementById("submit-quiz-btn");
    if (submitBtn) {
        submitBtn.disabled = true;
    }
}

// Show color-coded feedback under each question card
function showFeedback(qId, isCorrect, explanationText) {
    const feedbackDiv = document.getElementById(`${qId}-feedback`);
    if (!feedbackDiv) {
        return;
    }

    feedbackDiv.style.display = "block";
    feedbackDiv.className = `question-feedback ${isCorrect ? "feedback-correct" : "feedback-incorrect"}`;
    feedbackDiv.innerHTML = isCorrect ? "Correct!" : `Incorrect. ${explanationText}`;
}

// Reset form inputs, feedback boxes, and timer for a retake
function resetQuiz() {
    const form = document.getElementById("http-quiz-form");
    if (form) {
        form.reset();
    }

    const resultsBox = document.getElementById("quiz-results");
    if (resultsBox) {
        resultsBox.style.display = "none";
        resultsBox.className = "";
        resultsBox.innerHTML = "";
    }

    document.querySelectorAll(".question-feedback").forEach((el) => {
        el.style.display = "none";
        el.innerHTML = "";
    });

    const submitBtn = document.getElementById("submit-quiz-btn");
    if (submitBtn) {
        submitBtn.disabled = false;
    }

    totalSeconds = QUIZ_DURATION_SECONDS;
    secondsElapsed = 0;
    const timerDisplay = document.getElementById("timer-display");
    if (timerDisplay) {
        timerDisplay.textContent = "10:00";
    }
    startTimer();
}

// Initialize shared menu behavior and quiz listeners when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();

    const quizForm = document.getElementById("http-quiz-form");
    if (quizForm) {
        startTimer();

        const submitBtn = document.getElementById("submit-quiz-btn");
        const resetBtn = document.getElementById("reset-quiz-btn");

        if (submitBtn) {
            submitBtn.addEventListener("click", () => gradeQuiz(false));
        }

        if (resetBtn) {
            resetBtn.addEventListener("click", () => resetQuiz());
        }
    }
});
