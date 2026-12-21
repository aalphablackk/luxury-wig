// Sample products. Their positions in the array give the rail its starting order.
const wigs = [
    { id: 'bob', name: 'Sleek Bob', colour: 'Natural black', inches: 10, price: 85000,
      wall: '#f1ddc6', detail: 'A clean, blunt bob with a centre part and a smooth finish.' },
    { id: 'copper', name: 'Copper Curls', colour: 'Caramel brown', inches: 14, price: 115000,
      wall: '#ead3c4', detail: 'Springy shoulder-length curls with warm copper highlights.' },
    { id: 'wave', name: 'Body Wave', colour: 'Natural black', inches: 20, price: 125000,
      wall: '#f4d4cb', detail: 'Long, soft waves with a sweeping side part and plenty of movement.' },
    { id: 'honey', name: 'Honey Straight', colour: 'Honey brown', inches: 22, price: 145000,
      wall: '#eed3b4', detail: 'A sleek centre part with darker roots and honey-toned lengths.' },
    { id: 'deep', name: 'Deep Curl', colour: 'Natural black', inches: 18, price: 110000,
      wall: '#f4d5bd', detail: 'Full, closely defined curls with a softly swept hairline.' }
];

function byId(id) {
    return document.getElementById(id);
}

function money(amount) {
    return '₦' + amount.toLocaleString('en-NG');
}

function photo(wig, back) {
    return 'images/' + wig.id + (back ? '-back' : '') + '.webp';
}

function description(wig) {
    return wig.colour + ' · ' + wig.inches + ' inches';
}

let current = 2; // Start with Body Wave. Counting starts at zero.
let showingBack = false;
const rail = byId('rail');

// Create each print once. Later we only change its position and the details.
function buildGallery() {
    let portraits = '';
    let dots = '';
    wigs.forEach((wig, index) => {
        portraits += `
            <button class="print" id="print${index}" aria-label="${wig.name}" onclick="choose(${index})">
                <span class="hook"></span>
                <span class="paper">
                    <img src="${photo(wig, false)}" alt="">
                    <img class="reverse" src="${photo(wig, true)}" alt="">
                </span>
            </button>`;
        dots += `<button id="dot${index}" aria-label="Show ${wig.name}" onclick="choose(${index})"></button>`;
    });
    rail.innerHTML += portraits;
    byId('dots').innerHTML = dots;
}

// Five possible places, relative to the chosen print. Wrap around at either end.
function choose(index) {
    current = index;
    const wig = wigs[current];
    wigs.forEach((item, i) => {
        let place = i - current;
        if (place > 2) place -= wigs.length;
        if (place < -2) place += wigs.length;
        byId('print' + i).dataset.place = place;
        byId('print' + i).setAttribute('aria-pressed', i === current);
        byId('dot' + i).setAttribute('aria-pressed', i === current);
    });
    turn(false);
    byId('hero').style.backgroundColor = wig.wall;
    const words = wig.name.split(' ');
    byId('name').innerHTML = `${words[0]} <em>${words[1]}</em>`;
    byId('spec').textContent = description(wig);
    byId('price').textContent = money(wig.price);
    // Alternate two identical CSS animations to replay the entrance on each selection.
    byId('caption').classList.toggle('replay');
}

function move(step) {
    let next = current + step;
    if (next === wigs.length) next = 0;
    if (next < 0) next = wigs.length - 1;
    choose(next);
}

function turn(back) {
    showingBack = back;
    rail.classList.toggle('turned', back);
    byId('front').setAttribute('aria-pressed', !back);
    byId('back').setAttribute('aria-pressed', back);
}

byId('hero').addEventListener('keydown', event => {
    stopShow();
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
});

// A horizontal swipe changes looks. Let the page handle vertical scrolling.
let startX, startY;
rail.addEventListener('touchstart', event => {
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
});
rail.addEventListener('touchend', event => {
    const x = event.changedTouches[0].clientX - startX;
    const y = event.changedTouches[0].clientY - startY;
    if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y)) {
        if (event.cancelable) event.preventDefault();
        stopShow();
        move(x < 0 ? 1 : -1);
    }
}, { passive: false });

buildGallery();
choose(current);

// Optional slideshow. It runs only when the visitor explicitly presses Play.
let timer = null;
const play = byId('play');
function stopShow() {
    clearInterval(timer);
    timer = null;
    play.setAttribute('aria-pressed', 'false');
    play.setAttribute('aria-label', 'Play slideshow');
    byId('caption').setAttribute('aria-live', 'polite');
}

play.onclick = function () {
    if (timer !== null) {
        stopShow();
        return;
    }
    timer = setInterval(() => move(1), 5000);
    play.setAttribute('aria-pressed', 'true');
    play.setAttribute('aria-label', 'Pause slideshow');
    byId('caption').setAttribute('aria-live', 'off');
};

document.addEventListener('click', event => {
    if (!play.contains(event.target)) stopShow();
});
document.addEventListener('visibilitychange', stopShow);
