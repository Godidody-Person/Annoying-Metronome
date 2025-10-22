// Create an audio context
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

var stick;
var playing;
var bpm;

var beep;

var noise;
var pitch;

var since = 0;

var counter;

$(document).ready(() => {
    stick = $("#stick");
    playing = false;

    bpm = 120;

    setBpm();

    noise = 1;
    pitch = 1;

    $("#text").on('click', () => { $("#text").select(); });

    $("#bpm").on('change', () => {
        bpm = Number($("#bpm").val());
        $("#speed").val(bpm);
        start(); 
    });
    
    $("#noise").on('input', () => {
        noise = Number($("#noise").val());
        if(playing){
            restart();
        }
    });

    $("#pitch").on('input', () => {
        pitch = Number($("#pitch").val());
        if(playing){
            restart();
        }
    });

    $("#speed").on('input', () => {
        bpm = $("#speed").val();

        setBpm();
        
        if(playing){
            restart();
        }
    })
});

function setBpm(){
    $("#bpm").val(bpm);
}

// Load a sound (async)
async function loadSound(url) {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    return await audioCtx.decodeAudioData(arrayBuffer);
}

// Play a buffer at a specific time
function playBuffer(buffer, startTime) {
    const source = audioCtx.createBufferSource();
    source.playbackRate.value = pitch;
    source.buffer = buffer;

    const gainNode = audioCtx.createGain();
    gainNode.gain.value = noise;
    source.connect(gainNode).connect(audioCtx.destination);

    source.connect(audioCtx.destination);
    source.start(startTime);
}

// Example: play 10 quick sounds
async function start(){
    playing = !playing;

    if(!playing){
        stop();
        return;
    }

    play();
}

async function play(){
    $("#play").text('Stop')

    const sound = await loadSound("beep.wav");
    const now = audioCtx.currentTime;
    const gap = 1 / bpm * 60; // seconds

    playBuffer(sound, now);
    stick.addClass('moving');
    stick.css('animation-duration', gap * 2 + 's');

    updateMessage();
    counter = setInterval(() => {
        updateMessage();
    }, 1000);

    beep = setInterval(() => {
        playBuffer(sound, now);
    }, gap * 1000);
}

async function restart(){
    $("#play").text('Stop')
    clearInterval(beep);
    clearInterval(counter);

    // Get a reference to the last interval + 1
    const interval_id = window.setInterval(function(){}, Number.MAX_SAFE_INTEGER);

    // Clear any timeout/interval up to that id
    for (let i = 1; i < interval_id; i++) {
    window.clearInterval(i);
    }


    stick.removeClass('moving');

    const sound = await loadSound("beep.wav");
    const now = audioCtx.currentTime;
    const gap = 1 / bpm * 60; // seconds

    stick.addClass('moving');
    stick.css('animation-duration', gap * 2 + 's');

    updateMessage();
    counter = setInterval(() => {
        updateMessage();
    }, 1000);
    
    beep = setInterval(() => {
        playBuffer(sound, now);
    }, gap * 1000);
}

function stop(){
    stick.removeClass('moving');
    clearInterval(beep);
    clearInterval(counter);

    $("#play").text('Play')
}

function change(inc){
    bpm = (Number(inc) + Number(bpm));

    setBpm();
    
    if(playing){
        restart();
    }
}

function updateMessage(){
    since++;
    $("#msg").text(message());
    toggleShareButtons();
}

function message(){
    return `I have been listening to a ${pitch * 760}hz metronome at ${bpm}bpm with ${Math.max(Math.round(noise / 3), 1)}x volume for ${since} seconds.`
}

function toggleShareButtons(){
    const msg = $("#msg").text();
    
    const isDefault = msg === "Nothing... until you start the metronome 😏.";
    $("#share-email, #share-facebook, #share-twitter").toggle(!isDefault);
}

function shareUpdate(){
    if($("#msg").text().indexOf("Nothing.") > -1){
        $("#message2").show();
    }else{
        $("#message2").hide();
    }

    $("#text").val($("#msg").text());
}

function shareProductivity(platform){
    const msg = $("#msg").text();
    const isDefault = msg === "Nothing... until you start the metronome 😏.";

    if(isDefault) return;

    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(msg);

    let shareUrl;
    switch(platform){
        case 'email':
            shareUrl = `mailto:?subject=Check out my productivity&body=${text}`;
            break;
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}&text=${text}`;
            break;
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
            break;
        default:
            return;
    }
    window.open(shareUrl, '_blank');
}

window.start = start;
