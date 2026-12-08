///SCENE ORDER///
const baseOrder = ['letterParent',
    'mossParent',
    'shredderParent',
    'exploreParent',
    'proofReadParent',
    'mossParent',
    'forestParent',
    'proofReadParent',
    'shredderParent',
    'forestParent'];

///TIMED SCENES///
const timedCycle = ['mossParent', 'shredderParent', 'proofReadParent'];
const timedRounds = 5;
const timedStart = baseOrder.length;

const ids = [...baseOrder];
for (let r = 0; r < timedRounds; r++) ids.push(...timedCycle);
ids.push('endScene');

const order = ids.map(id => document.getElementById(id));

let current = 0;
let sceneTimer = null;

///TIME LIMIT///
const baseTime = { mossParent: 15, shredderParent: 10, proofReadParent: 25 };
const shrink = 0.9; 
const minTime = 2;
const timerBar = document.getElementById('timerBar');

function startTimer(scene) {
    const base = baseTime[scene.id];
    if (current < timedStart || !base) {
        timerBar.style.opacity = 0;
        return;
    }

    const seconds = Math.max(minTime, base * shrink ** (current - timedStart));

    ///TIME BAR///
    timerBar.style.transition = 'none';
    timerBar.style.width = '100%';
    timerBar.style.opacity = 1;
    timerBar.offsetWidth;
    timerBar.style.transition = `width ${seconds}s linear`;
    timerBar.style.width = '0%';

    ///OUT OF TIME///
    sceneTimer = setTimeout(nextScene, seconds * 1000);
}

function goTo(index) {
    clearTimeout(sceneTimer);   // finishing a task cancels its timer
    order[current].classList.remove('active');
    current = index;
    order[current].classList.add('active');
    order[current].dispatchEvent(new Event('enter'));

    if (current === timedStart) startVignette();
    startTimer(order[current]);
}

function nextScene() {
    if (current >= order.length - 1) return;
    goTo(current + 1);
}

///SCENE ONE: LETTER CLICK///
order[0].addEventListener('click', nextScene);

///SCENE TWO: RANDOM MOSS///
const mossScene = document.getElementById('mossParent');
const mossField = document.getElementById('mossField');
const mossDisplay = document.getElementById('counter');
const mossGoal = Number(mossScene.dataset.goal);
const mossSize = 80;
let mossFound = 0;

function setupMoss() {
    mossField.innerHTML = '';
    mossFound = 0;
    mossDisplay.textContent = 0;

    for (let i = 0; i < mossGoal; i++) {
        const moss = document.createElement('img');
        moss.src = 'images/mossball.png';
        moss.className = 'mossPiece';
        moss.style.left = Math.random() * (window.innerWidth - mossSize) + 'px';
        moss.style.top = Math.random() * (window.innerHeight - mossSize) + 'px';

        moss.addEventListener('click', () => {
            moss.remove();
            mossFound++;
            mossDisplay.textContent = mossFound;
            if (mossFound >= mossGoal) nextScene();
        });

        mossField.appendChild(moss);
    }
}
mossScene.addEventListener('enter', setupMoss);

///MAGNIFYING GLASS CURSOR///
const glass = document.getElementById('magnifyingGlass');

document.addEventListener('mousemove', (e) => {
    glass.style.left = (e.clientX - glass.offsetWidth / 4) + 'px';
    glass.style.top = (e.clientY - glass.offsetHeight / 3) + 'px';
});

///SCENE THREE: SHREDDER///
const stack = document.getElementById('paperStack');
const shredGoal = Number(document.getElementById('shredderParent').dataset.goal);
let shredded = 0;
function setupShredder() {
    stack.innerHTML = '';
    shredded = 0;

    for (let i = 0; i <= shredGoal; i++) {
        const sheet = document.createElement('img');
        sheet.src = 'images/shredPaper.png';
        sheet.className = 'sheet';
        sheet.style.top = (i * 4) + 'px';
        sheet.style.zIndex = shredGoal - i;
        sheet.style.filter = `brightness(${1 - i * 0.15})`;
        stack.appendChild(sheet);
    }
}
document.getElementById('shredderParent').addEventListener('enter', setupShredder);

stack.addEventListener('click', () => {
    const top = stack.querySelector('.sheet:not(.feeding)');
    if (!top) return;
    top.classList.add('feeding');

    top.addEventListener('transitionend', () => {
        top.remove();
        stack.querySelectorAll('.sheet').forEach((s, index) => {
    s.style.filter = `brightness(${1 - index * 0.15})`;
        });
        shredded++;
        if (shredded >= shredGoal) nextScene();
    }, { once: true });
});
///SCENE IDKKK: TOWN////
document.getElementById('exploreParent').addEventListener('click', nextScene);

///SCENE FIVE?: COPY////
const proofInput = document.getElementById('proofInput');
const original = document.getElementById('original');

const sentences = [
    'Should a librarian above the dog grease the moon shark?',
    'Seventeen umbrellas negotiated with the sleepy lighthouse.',
    'Please deliver the purple clock to the humming refrigerator.',
    'Will the skyscraper itch the hat at this doctor?',
    'Once upon foot of this place upon forest',
    'Buzzing-noise little only reason forest buzzing',
];
let proofVisit = 0;

document.getElementById('proofReadParent').addEventListener('enter', () => {
    original.textContent = sentences[proofVisit % sentences.length];
    proofVisit++;
    proofInput.value = '';
    proofInput.focus();
});

///CONTINUE WHEN FINISH TYPING///
proofInput.addEventListener('input', () => {
    if (proofInput.value.trim() === original.textContent.trim()) nextScene();
});

///SCENE STILL DONT KNOW:FOREST///
document.getElementById('forestParent').addEventListener('click', nextScene);

///REPEATSSSSSSSSSSSSS///
///DIFFERENT TEXT ON REPEAT///
function typeLine(el, text) {
    el.textContent = text;
    el.getAnimations().forEach(a => a.cancel());   
    const n = text.length;
    el.animate(
        [{ width: '0ch' }, { width: (n + 1) + 'ch' }],
        { duration: n * 50, easing: `steps(${n}, end)`, fill: 'forwards' }
    );
}

///NEW TEXT///
const lines = {
    mossParent:      [null, 'There is more moss to collect ▾'],
    shredderParent:  [null, 'More paper to shred. It never ends ▾'],
    proofReadParent: [null, 'What do these even mean? ▾'],
    forestParent:    [null, 'Back at the greenhouse site. I got no deadline and no one checks in on my progress. ▾']
};

const visits = {};

Object.keys(lines).forEach(id => {
    const scene = document.getElementById(id);
    visits[id] = 0;

    scene.addEventListener('enter', () => {
        const list = lines[id];
        const text = list[Math.min(visits[id], list.length - 1)];
        visits[id]++;
        if (text) typeLine(scene.querySelector('.type'), text);
    });
});

///VIGNETTE///
const vignette = document.getElementById('vignette');
const vignetteSeconds = 75;   // time until fully dark

function startVignette() {
    const start = performance.now();
    function frame(now) {
        const d = Math.min(1, (now - start) / (vignetteSeconds * 1000));
        vignette.style.setProperty('--dark', d);
        if (d < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

///ENDING///
const endParagraphs = [
    '...how long have I been doing this for?',
    'a week? 15 years? I cannot really tell anymore.',
    ' ',
    'The moss still fills the forest,', 
    'the shredder still has paper to shred,', 
    'and the passages to copy never end.',
    '',
    'I pick up the next page, and the pile stays the same.',
];
const endSpeed = 90;       ///CHARACTER SPEED MS///
const endPause = 1500;     ///PARAGRAPH PAUSE MS///

document.getElementById('endScene').addEventListener('enter', () => {
    vignette.style.setProperty('--dark', 1);

    const box = document.getElementById('endText');
    box.innerHTML = '';

    let p = 0;
    let c = 0;
    let el = null;

    function tick() {
        if (c === 0) {
            el = document.createElement('p');
            box.appendChild(el);
        }
        if (c < endParagraphs[p].length) {
            el.textContent += endParagraphs[p][c++];
            setTimeout(tick, endSpeed);
        } else if (++p < endParagraphs.length) {
            c = 0;
            setTimeout(tick, endPause);
        }
    }
    tick();
});

///DONEEEEE YAYYYY///
