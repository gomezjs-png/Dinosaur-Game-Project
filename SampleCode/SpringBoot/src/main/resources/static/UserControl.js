/*
Dinosaur Project
UserControl.js
This JavaScript document will hold interactive user aspects inside the site.
*/
/* database connection to the API*/
const API_Base = "";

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

/* Opening initial popup */
openBtn.addEventListener('click', ()=>{
    console.log('button clicked');
    blackWrapper.classList.add('open');
});



/* -------------------- */
/*Sign up and login page*/
/* -------------------- */
const signupForm   = document.getElementById("signupForm");
const signinForm   = document.getElementById("signinForm");
const popupTitle   = document.getElementById("popupTitle");
const authMessage  = document.getElementById("authMessage");

//Switching between both login and signup
function showLogIn(){
    signupForm.hidden = true;
    signinForm.hidden = false;
    popupTitle.textContent = "Welcome back! Sign in";
    showMessage("");
}
function showSignUp(){
    signupForm.hidden = false;
    signinForm.hidden = true;
    popupTitle.textContent = "Wanna Save your progress? Become a member";
    showMessage("");
}
//Having the button reaction here
document.getElementById("signInPage").addEventListener("click", showLogIn)
document.getElementById("signupPage").addEventListener("click", showSignUp)

//if any server messages show up they will show in a corresponding color
function showMessage(text, isError = false){
    authMessage.textContent = text;
    authMessage.style.color = isError ? "crimson":"green";
}

//sending the JSON to the springboot controller
async function postJson(path, body){
    try{
        const res = await fetch(API_Base + path, {
            method : "POST",
            headers: {"Content-Type":"application/json"},
            body:JSON.stringify(body)
        });
        const data = await res.json().catch(() => ({}));
        return {ok: res.ok, data};
    } catch (err){
        return {ok: false, data: {error: "Cant reach the server. Is springboot running?"}};
    }
}
//signup -> POST /api/sign up
signupForm.addEventListener("submit", async(e) =>{
    e.preventDefault();//stopping page from reloading
    const {ok, data} = await postJson("/api/signup",{
        username: document.getElementById("username").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    });
    if (ok){
        signupForm.reset();
        showLogIn();
        showMessage(data.message);
        loadAchievements();
    }else{
        showMessage(data.error || "sign up failed.", true);
    }

});
//login -> POST /api/login
signinForm.addEventListener("submit", async(e) =>{
    e.preventDefault();
    const {ok, data} = await postJson("/api/login",{
        identifier: document.getElementById("usernameChosen").value.trim(),
        password: document.getElementById("passwordChosen").value
    });
    if (ok){
        signinForm.reset();
        showMessage(data.message);
        sessionStorage.setItem("dinoUser", data.username); //remembering the user information until tab is closed
        openBtn.textContent = "Hi "+ data.username;
        setTimeout(() => blackWrapper.classList.remove('open'), 1000);
    }else{
        showMessage(data.error || "sign in failed.", true);
    }
});
//adding a greeting meessage to where login/signup used to be
const savedUser = sessionStorage.getItem("dinoUser");
if(savedUser){
    openBtn.textContent = "Hi " + savedUser;
    loadAchievements();
}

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

//escape html function
function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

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
                <td>${index + 1}</td>
                <td>${escapeHtml(score.player)}</td>
                <td>${Number(score.distance)}</td>
                <td>${escapeHtml(score.time || "00:00")}</td>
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
/*Saving a run that just finished. Will run a message in console if the user is not logged into an account*/
async function saveRun(score){
    //setting a try block for network request errors
    try{
        //sending a request to endpoint
        const res = await fetch (API_Base + "/api/runs",{
            method : "POST",
            headers : {"Content-Type": "application'/json" },
            body: JSON.stringify({score : score})
        });
        if(res.ok) loadAchievements();
    }catch(error) {
        console.log("run couldn't be saved", error);
    }
}


/*Marking a players unlocked achievements*/
async function loadAchievements(){
    try{
        const res = await fetch (API_Base + "/api/unlocks");
        if (!res.ok) throw new Error("achievements not loaded, status " + res.status);
        const data = await res.json();
        //running through the amount of values inside of unlocks
        for(let i = 0; i<data.unlocks.length; i++){
            //Getting the current unlock where i is
            const u = data.unlocks[i];
            //finding the matching unlock value inside of the table
            const box = document.getElementById(u.code.replace("score_", ""));
            if (box) box.classList.add("fulfilled");
            //Checking for the highscores inside of the unlocks table that players need to unlock dino skins
            if (u.code === "score_100") document.getElementById("brach").classList.remove("locked");
        }

    }catch (error) {
        console.log(error.message);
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
const nightModeBtn = document.getElementById("night-mode");

//switches night mode on/off and saves the state for current play
function setNightMode(enabled) {
    //add or remove the night-mode class based on whether it's enabled
    document.body.classList.toggle("night-mode", enabled);

    //update toggle button text so user can see current state
    if (nightModeBtn) {
        nightModeBtn.textContent = enabled ? "Night Mode: ON" : "Night Mode: OFF";
    }

    //save the preference is sessionStorage soeven if you reload, preference doesn't change
    sessionStorage.setItem("dinoNightMode", enabled ? "true" : "false");
}

if (nightModeBtn) {
    const savedNightMode = sessionStorage.getItem("dinoNightMode") === "true";
    setNightMode(savedNightMode);

    nightModeBtn.addEventListener("click", () => {
        const isEnabled = !document.body.classList.contains("night-mode");
        setNightMode(isEnabled);
    });
}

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
const velociButton = document.getElementById("veloci");

/* open and close character page */
characterButton.addEventListener("click", () => {characterPopup.classList.add("open-chara-popup");});
backButton.addEventListener("click", () => {characterPopup.classList.remove("open-chara-popup");})
closeCharacter.addEventListener("click", () => {characterPopup.classList.remove("open-chara-popup"); settingsPopup.classList.remove("open-popup");});

/* shows which dinosaur is selected */
stegButton.addEventListener("click", () => {stegButton.classList.add("select-dino"); brachButton.classList.remove("select-dino"); velociButton.classList.remove("select-dino");});
brachButton.addEventListener("click", () => {brachButton.classList.add("select-dino"); stegButton.classList.remove("select-dino"); velociButton.classList.remove("select-dino");});
velociButton.addEventListener("click", () => {velociButton.classList.add("select-dino"); brachButton.classList.remove("select-dino"); stegButton.classList.remove("select-dino");});

/* achievements */
const achievementsButton = document.getElementById("achievements");
const achievementsPopup = document.getElementById("achievements-popup");
const achievementsBack = document.getElementById("achievements-back");
const closeAchievements = document.getElementById("close-achievements");

/* open and close achievements page */
achievementsButton.addEventListener("click", () => {achievementsPopup.classList.add("open-popup");});
achievementsBack.addEventListener("click", () => {achievementsPopup.classList.remove("open-popup");});
closeAchievements.addEventListener("click", () => {achievementsPopup.classList.remove("open-popup"), settingsPopup.classList.remove("open-popup");})