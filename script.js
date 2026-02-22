let timer = 120;
let opponentFinishTime = null;
let interval;
let playerElo = 1100;
// Switch Screens
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// Start Match
function startMatch() {
  showScreen("matchmaking");

  setTimeout(() => {
    showScreen("battle");
    startBattle();
  }, 2000);
}

// Start Battle
function startBattle() {
  timer = 120;
  document.getElementById("timer").innerText = timer;

  simulateOpponentTyping();

  interval = setInterval(() => {
    timer--;
    document.getElementById("timer").innerText = timer;

    // If opponent already finished and timer hits finish time
    if (opponentFinishTime !== null && timer === opponentFinishTime) {
      endGame("⚔️ Opponent Submitted First! You Lose!");
    }

    if (timer <= 0) {
      endGame("⏰ Time's Up! Opponent Wins!");
    }

  }, 1000);
}

// Opponent Typing Simulation
function simulateOpponentTyping() {
  const opponentCode = document.getElementById("opponentCode");
  const status = document.getElementById("opponentStatus");

  opponentCode.value = "";
  status.innerText = "Opponent is reading the problem...";

  const fakeSolution =
`function reverseArray(nums) {
    let left = 0;
    let right = nums.length - 1;

    while(left < right) {
        let temp = nums[left];
        nums[left] = nums[right];
        nums[right] = temp;
        left++;
        right--;
    }

    return nums;
}`;

  // Opponent thinking before typing (2–4 sec)
  const thinkingTime = Math.random() * 2000 + 2000;

  setTimeout(() => {
    status.innerText = "Opponent is typing...";
    let i = 0;

    function typeCharacter() {
      if (i < fakeSolution.length) {
        opponentCode.value += fakeSolution[i];

        let delay = Math.random() * 120 + 80;

        if (fakeSolution[i] === "\n") delay = 350;
        if (fakeSolution[i] === "{") delay = 400;
        if (fakeSolution[i] === ";") delay = 250;

        i++;
        setTimeout(typeCharacter, delay);
      } else {
        status.innerText = "Opponent finished coding!";
        
        // Opponent will submit 3–6 seconds after finishing
        const submitDelay = Math.random() * 3000 + 3000;
        opponentFinishTime = timer - Math.floor(submitDelay / 1000);
      }
    }

    typeCharacter();
  }, thinkingTime);
}

// Submit User Code
function submitCode() {
  clearInterval(interval);

  const code = document.getElementById("code").value;

  // Multiple hidden test cases
  const testCases = [
    { input: [1,2,3,4,5], expected: [5,4,3,2,1] },
    { input: [10,20], expected: [20,10] },
    { input: [7], expected: [7] },
    { input: [], expected: [] },
    { input: [-1,5,3], expected: [3,5,-1] }
  ];

  try {
    const userFunction = new Function(code + " return reverseArray;")();

    for (let i = 0; i < testCases.length; i++) {
      const test = testCases[i];

      // Clone input to avoid mutation issues
      const inputCopy = [...test.input];

      const result = userFunction(inputCopy);

      if (JSON.stringify(result) !== JSON.stringify(test.expected)) {
        endGame(`❌ Failed on Test Case ${i + 1}`);
        return;
      }
    }

    endGame("🏆 All Test Cases Passed! +25 ELO");

  } catch (error) {
    endGame("💥 Runtime Error!");
  }
}
// End Game
function endGame(message) {
  clearInterval(interval);

  const card = document.getElementById("resultCard");
  const icon = document.getElementById("resultIcon");
  const text = document.getElementById("resultText");
  const subtext = document.getElementById("resultSubtext");

  card.classList.remove("win", "lose");

  if (message.includes("All Test Cases Passed")) {
    const gained = 25;
    playerElo += gained;

    card.classList.add("win");
    icon.innerHTML = "📈";
    text.innerText = "Victory";
    subtext.innerText = `+${gained} Rating\nNew Rating: ${playerElo}`;
  } else {
    const lost = 15;
    playerElo -= lost;

    card.classList.add("lose");
    icon.innerHTML = "📉";
    text.innerText = "Defeated";
    subtext.innerText = `-${lost} Rating\nNew Rating: ${playerElo}`;
  }

  showScreen("result");
}

// Restart
function restart() {
  location.reload();
}

// Hint
function showHint() {
  document.getElementById("hint").innerText =
    "Hint: Swap elements from start and end moving inward until they meet.";
}

function runCode() {
  const code = document.getElementById("code").value;
  const outputBox = document.getElementById("outputBox");

  const testCases = [
    { input: [1,2,3,4,5], expected: [5,4,3,2,1] },
    { input: [10,20], expected: [20,10] },
    { input: [7], expected: [7] }
  ];

  outputBox.innerHTML = "Running test cases...<br>";

  try {
    const userFunction = new Function(code + " return reverseArray;")();

    testCases.forEach((test, index) => {
      const inputCopy = [...test.input];
      const result = userFunction(inputCopy);

      const passed =
        JSON.stringify(result) === JSON.stringify(test.expected);

      outputBox.innerHTML += `
        Test Case ${index + 1}: 
        ${passed ? "✅ Passed" : "❌ Failed"}<br>
        Input: ${JSON.stringify(test.input)}<br>
        Expected: ${JSON.stringify(test.expected)}<br>
        Got: ${JSON.stringify(result)}<br><br>
      `;
    });

  } catch (error) {
    outputBox.innerHTML = "💥 Runtime Error!";
  }
}