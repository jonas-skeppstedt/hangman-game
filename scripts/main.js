const baseurl = "https://random-words-api.kushcreates.com/api?language=en&type=uppercase&category=";
let categoryIndex = 0;
let category;

let hangmanCount;
let randomWord;
let displayWord = [];

const categories = ["animals", "sports", "games", "softwares", "programming_languages", "companies"];

const keyboardRow1 = document.getElementById("keyboard-row1");
const keyboardRow2 = document.getElementById("keyboard-row2");
const keyboardRow3 = document.getElementById("keyboard-row3");
const hangmanContainer = document.getElementById("hangman-container");

setupGame();

function setupGame()
{
  hangmanCount = 0;
  hangmanContainer.innerHTML = `<img src='images/0.png'>`;

  categorySelect();
  getSecretWord();
  setKeyboard();
}

function categorySelect()
{
  const categoryContainer = document.getElementById("category-container");

  category = categories[categoryIndex];

  categoryContainer.innerHTML = `
    <button type="button" class="category-button" id="category-left">&lt;</button>
    <span>Category</span>
    <button type="button" class="category-button" id="category-right">&gt;</button>
    <h2>${category.replace("_", " ")}</h2>
    `;

  document.getElementById("category-right").addEventListener("click", categoryIndexRight);
  document.getElementById("category-left").addEventListener("click", categoryIndexLeft);
}

function categoryIndexRight()
{
  categoryIndex++;

  if (categoryIndex >= categories.length)
  {
    categoryIndex = 0;
  }

  setupGame();
}

function categoryIndexLeft()
{
  categoryIndex--;

  if (categoryIndex < 0)
  {
    categoryIndex = categories.length - 1;
  }

  setupGame();
}

async function getSecretWord()
{
  try
  {
    randomWord = "";
    displayWord.length = 0;

    let url = baseurl + categories[categoryIndex];
    const response = await fetch(url);

    if (!response.ok)
    {
      throw new Error("Network response was not ok");
    }

    const data = await response.json();

    randomWord = data[Math.floor(Math.random() * data.length)].word;
    console.log(`The secret word: ${randomWord}`);

    for (let i = 0; i < randomWord.length; i++)
    {
      switch (randomWord[i])
      {
        case " ":
        case "-":
        case "&":
        case ":":
        case "'":
          displayWord[i] = randomWord[i];
          break;
        default:
          if (/[0-9]/.test(randomWord[i]))
          {
            displayWord[i] = randomWord[i];
          }
          else
          {
            displayWord[i] = "_";
          }
      }
    }

    console.log(displayWord);
    updateDisplayWord();
  }
  catch (error)
  {
    console.log(`Something went wrong: ${error}`);
  }
}

function updateDisplayWord()
{
  const secretWord = document.getElementById("secret-word");

  secretWord.innerHTML = ``;

  for (let i = 0; i < randomWord.length; i++)
  {
    let p = document.createElement("p");

    switch (randomWord[i])
    {
      case " ":
      case "-":
      case "&":
      case ":":
      case "'": p.className = "secret-space"; break;
      default:
        if (/[0-9]/.test(randomWord[i]))
        {
          p.className = "secret-space";
        }
        else
        {
          p.className = "secret-letter";
        }
    }

    p.textContent += displayWord[i];

    secretWord.appendChild(p);
  }
}

function setKeyboard()
{
  const row1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"];
  const row2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"];
  const row3 = ["Z", "X", "C", "V", "B", "N", "M"];

  keyboardRow1.innerHTML = row1
    .map(letter => `<button class="letter-key" data-letter="${letter}">${letter}</button>`)
    .join("");

  keyboardRow2.innerHTML = row2
    .map(letter => `<button class="letter-key" data-letter="${letter}">${letter}</button>`)
    .join("");

  keyboardRow3.innerHTML = row3
    .map(letter => `<button class="letter-key" data-letter="${letter}">${letter}</button>`)
    .join("");

  document.querySelectorAll(".letter-key").forEach(button =>
  {
    button.addEventListener("click", checkLetter);
  })
}

function checkLetter(event)
{
  if (event.target.classList.contains("correct") || event.target.classList.contains("wrong"))
  {
    return;
  }

  const letter = event.target.dataset.letter;

  console.log("Clicked:", letter);

  if (randomWord.includes(letter))
  {
    event.target.classList.toggle("correct");
    revealLetter(letter);

    if (!displayWord.includes("_"))
    {
      gameCompleted();
    }
  }
  else
  {
    event.target.classList.toggle("wrong");

    hangmanCount++;
    hangmanContainer.innerHTML = `<img src='images/${hangmanCount}.png'>`;

    if (hangmanCount == 11)
    {
      gameOver();
    }
  }
}

function revealLetter(letter)
{
  for (let i = 0; i < randomWord.length; i++)
  {
    if (randomWord[i] === letter)
    {
      displayWord[i] = letter;
    }
  }

  updateDisplayWord();
}

function gameOver()
{
  for (let i = 0; i < randomWord.length; i++)
  {
    displayWord[i] = randomWord[i];
  }

  updateDisplayWord();

  restartGame(`<h1 class="gameOver">Game over, you failed to solve the word!</h1>`);
}

function gameCompleted()
{
  restartGame(`<h1 class="gameCompleted">Congratulations, you solved the word!</h1>`);
}

function restartGame(gameResult)
{
  keyboardRow1.innerHTML = gameResult;
  keyboardRow2.innerHTML = `<button type="button" class="restart-button" id="restart-button">Restart</button>`;
  keyboardRow3.innerHTML = ``;

  document.getElementById("restart-button").addEventListener("click", setupGame);
}