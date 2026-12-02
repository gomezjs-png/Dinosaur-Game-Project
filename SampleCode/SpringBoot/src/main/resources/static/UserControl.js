/*
Dinosaur Project
UserControl.js
This JavaScript document will hold interactive user aspects inside the site.
*/
console.log('script is running');
const openBtn = document.querySelector('.btn');
const blackWrapper   = document.querySelector('.black-wrapper');
const closeBtn = document.querySelector('.close');

/*test*/
console.log('script loaded');
console.log(openBtn, blackWrapper, closeBtn);


openBtn.addEventListener('click', ()=>{
    console.log('button clicked');
    blackWrapper.classList.add('open');
});
closeBtn.addEventListener('click', () => {
    blackWrapper.classList.remove('open');
});

/* ------------- */
/* settings page */
/* ------------- */

const settingsButton = document.getElementById("settings");
const settingsPopup = document.getElementById("settings-popup");
const closeSettings = document.getElementById("close");

/* open and close settings */
settingsButton.addEventListener("click", () => {settingsPopup.classList.add("open-popup");});
closeSettings.addEventListener("click", () => {settingsPopup.classList.remove("open-popup");});

/*high score leaderboard*/
const hsButton = document.getElementById("highscores");
const hsPopup = document.getElementById("hs-popup");
const backHs = document.getElementById("back-hs");
const closeHs = document.getElementById("close-hs");

//load leaderboard
async function loadLeaderboard() {
    const lbBody = document.getElementById("lb-body");

    //set a try block to catch errors for network requests
    try {
        // Fetch data from ScoreController GET endpoint
        const response = await fetch('http://localhost:8080/api/scores'); //sends http get request and waits for response

        if (!response.ok) {//checks if HTTP response shows an error
            throw new Error('Failed to fetch leaderboard data');
        }

        const scores = await response.json(); //parse through the http response body as json into a scores array

        // Clear any old rows in the table
        lbBody.innerHTML = '';

        // If no scores exist yet in the database, tell user there are no high scores
        if (scores.length === 0) {
            lbBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No high scores yet!</td></tr>`;
            return;
        }

        // Loop through each score object and create table rows dynamically
        scores.forEach((score, index) => {
            const row = document.createElement('tr'); //create a new table row for each score
            row.innerHTML = `
                <td>${index + 1}</td> //displays rank based on index position
                <td>${escapeHtml(score.player)}</td>  //displays username
                <td>${score.distance}</td>       //displays distance score
                <td>${escapeHtml(score.time || "00:00")}</td>          //displays recorded time or defaults to 00:00
            `;
            lbBody.appendChild(row); //adds row into leaderboard
        });

    } catch (error) { //catches errors
        console.error('Error loading leaderboard:', error);
        lbBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Failed to load scores</td></tr>`;
    }
}

//function to inject score
async function submitScore(player, distance, time) {

    //create object containing score data
    const scoreData = {
        player: player,
        distance: distance,
        time: time
    };

    try {
        //send POST request to controller endpoint
        const response = await fetch('http://localhost:8080/api/scores', {
            method: 'POST',                 //sending data to be saved and specifies method as POST
            headers: { //defines headers for the request
                'Content-Type': 'application/json'  //tells backend that request body is json format
            },
            body: JSON.stringify(scoreData)  //converts java object into json string text
        });

        //check if server responded with an error status
        if (!response.ok) {
            throw new Error('Failed to save score to database'); //throws error if score cant be saved
        }

        //parses the JSON response returned from spring boot application
        const savedScore = await response.json();
        console.log('Score saved successfully:', savedScore); //logs a success message

        //redraw leaderboard with new score on it
        if (typeof loadLeaderboard === 'function') { // checks if the loadLeaderboard function is defined in the current context
            loadLeaderboard(); // calls loadLeaderboard to immediately update the displayed UI rankings
        }

    } catch (error) {
        //log any network failures or server crashes
        console.error('Error saving score:', error);
    }
}


hsButton.addEventListener("click", () => {hsPopup.classList.add("open-hs-popup"); loadLeaderboard();});
backHs.addEventListener("click", ()=> {hsPopup.classList.remove("open-hs-popup");});
closeHs.addEventListener("click", ()=> {hsPopup.classList.remove("open-hs-popup"), settingsPopup.classList.remove("open-popup");});


/* background */
const bgButton = document.getElementById("background");
const bgPopup = document.getElementById("bg-popup");
const backBg = document.getElementById("back-bg")
const closeBg = document.getElementById("close-bg")

bgButton.addEventListener("click",() => {bgPopup.classList.add("open-bg-popup");});
backBg.addEventListener("click", () => {bgPopup.classList.remove("open-bg-popup");});
closeBg.addEventListener("click", ()=>{bgPopup.classList.remove("open-bg-popup"), settingsPopup.classList.remove("open-popup");});


/* character */
const characterButton = document.getElementById("character");
const characterPopup = document.getElementById("character-popup");
const backButton = document.getElementById("back-button");
const closeCharacter = document.getElementById("close-character");
const stegButton = document.getElementById("steg");
const brachButton = document.getElementById("brach");

/* open and close character page */
characterButton.addEventListener("click", () => {characterPopup.classList.add("open-popup");});
backButton.addEventListener("click", () => {characterPopup.classList.remove("open-popup");})
closeCharacter.addEventListener("click", () => {characterPopup.classList.remove("open-popup"); settingsPopup.classList.remove("open-popup");});

/* shows which dinosaur is selected */
stegButton.addEventListener("click", () => {stegButton.classList.add("select-dino"); brachButton.classList.remove("select-dino")});
brachButton.addEventListener("click", () => {brachButton.classList.add("select-dino"); stegButton.classList.remove("select-dino")})


/* achievements */
const achievementsButton = document.getElementById("achievements");
const achievementsPopup = document.getElementById("achievements-popup");
const achievementsBack = document.getElementById("achievements-back");
const closeAchievements = document.getElementById("close-achievements");

/* open and close achievements page */
achievementsButton.addEventListener("click", () => {achievementsPopup.classList.add("open-popup");});
achievementsBack.addEventListener("click", () => {achievementsPopup.classList.remove("open-popup");});
closeAchievements.addEventListener("click", () => {achievementsPopup.classList.remove("open-popup"), settingsPopup.classList.remove("open-popup");})