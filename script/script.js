function pronounceWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-EN"; // English
  window.speechSynthesis.speak(utterance);
}

const createElement = (arr) => {
  let htmlElement = arr.map((el) => `<span class="btn">${el}</span>`);
  return htmlElement.join(" ");
}

const handleSpinner = (status) => {
  if (status === true) {
    document.getElementById('spinner').classList.remove('hidden');
    document.getElementById('word-container').classList.add('hidden');
  } else {
    document.getElementById('spinner').classList.add('hidden');
    document.getElementById('word-container').classList.remove('hidden');
  }
}

const loadLevel = async () => {
  let url = 'https://openapi.programming-hero.com/api/levels/all';
  let response = await fetch(url)
  let json = await response.json();
  displayLevel(json.data);
}

const loadWordDetails = async (idName) => {
  let response = await fetch(`https://openapi.programming-hero.com/api/word/${idName}`)
  let details = await response.json();
  displayWordDetail(details.data);
}

const displayWordDetail = (wordDetail) => {
  let detailsContainer = document.getElementById('details-container');
  detailsContainer.innerHTML = `
        <div class="">
          <h2 class="text-2xl font-bold">${wordDetail.word ? wordDetail.word : "বাক্যটি পাওয়া যায়নি"} (<i class="fa-solid fa-microphone-lines"></i>:${wordDetail.pronunciation ? wordDetail.pronunciation : "উচ্চারণ পাওয়া যায় নি"})</h2>
        </div>
        <div class="space-y-1">
          <p class="font-bold">Meaning</p>
          <div class="font-bangla">${wordDetail.meaning ? wordDetail.meaning : "অর্থ পাওয়া যায় নি"}</div>
        </div>
        <div class="space-y-1">
          <p class="font-bold">Example</p>
          <div class="">${wordDetail.sentence}</div>
        </div>
        <div class="space-y-1">
          <h2 class="font-medium font-bangla">সমার্থক শব্দ গুলো</h2>
          <div>${createElement(wordDetail.synonyms)}</div>
        </div>
  `;
  document.getElementById('word_modal').showModal();
}

const removeActive = () => {
  const selectedButton = document.querySelectorAll('.lesson-btn');
  selectedButton.forEach((btn) => btn.classList.remove("active"));
}

const loadLevelWord = async (id) => {
  handleSpinner(true);
  let url = `https://openapi.programming-hero.com/api/level/${id}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      removeActive();
      const clickedBtn = document.getElementById(`lesson-btn-${id}`)
      clickedBtn.classList.add('active');
      displayLevelWord(data.data);
    })
}

const displayLevelWord = (levelWords) => {
  let wordContainer = document.getElementById('word-container');
  wordContainer.innerHTML = "";

  if (levelWords.length === 0) {
    wordContainer.innerHTML = `
     <section class="col-span-full text-center space-y-3">
      <img class="mx-auto" src="assets/alert-error.png" alt="">
      <p>এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
      <h2 class="text-xl md:text-3xl font-bold">নেক্সট Lesson এ যান</h2>
    </section>
    `;
    handleSpinner(false);
    return;
  }

  levelWords.forEach(levelWord => {
    let card = document.createElement('div');
    card.innerHTML = `
    <div class="bg-white p-6 lg:p-10 text-center space-y-4">
    <h2 class="text-2xl font-bold">${levelWord.word ? levelWord.word : "শব্দ পাওয়া যায় নি"}</h2>
    <p class="font-semibold text-sm md:text-base">Meaning / Pronunciation</p>
    <div class="text-base sm:text-xl font-bold text-gray-600">"${levelWord.meaning ? levelWord.meaning : "অর্থ পাওয়া যায় নি"} / ${levelWord.pronunciation ? levelWord.pronunciation : "উচ্চারণ পাওয়া যায় নি"}"</div>
    
    <div class="text-start flex justify-between items-center mt-9">
    <button class="btn bg-[#1A91FF10] hover:bg-[#1A91FF]" onclick="loadWordDetails(${levelWord.id})"><i class="fas fa-info-circle"></i></button>
    <button onclick="pronounceWord('${levelWord.word}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF]"><i class="fas fa-microphone-alt"></i></button>
    </div>
    </div>
    `;
    wordContainer.append(card)
    handleSpinner(false);
  })
}


const displayLevel = (levels) => {
  let levelsContainer = document.getElementById('level-container');
  levelsContainer.innerHTML = "";

  levels.forEach(level => {
    let btnDiv = document.createElement('div');
    btnDiv.innerHTML = `
        <button id="lesson-btn-${level.level_no}" onclick="loadLevelWord(${level.level_no})" class="btn btn-outline btn-primary lesson-btn"><i class="fa-solid fas fa-book-open"></i> Lesson -${level.level_no}</button>
    `

    levelsContainer.append(btnDiv);
  });
}

document.getElementById('searchBtn').addEventListener('click', () => {
  removeActive();
  let input = document.getElementById('searchInput');
  const searchValue = input.value.trim().toLowerCase();
  console.log(searchValue);

  fetch("https://openapi.programming-hero.com/api/words/all")
    .then((res) => res.json())
    .then((data) => {
      const allWords = data.data;
      console.log(allWords);
      const filterWords = allWords.filter((word) =>
        word.word.toLowerCase().includes(searchValue)
      );

      displayLevelWord(filterWords);
    });

})

loadLevel();