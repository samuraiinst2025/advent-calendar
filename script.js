document.addEventListener('DOMContentLoaded', () => {
    const calendarGrid = document.getElementById('calendar-grid');
    const totalCards = 25;
    const horrorCount = 5;

    // Web Audio API Context
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new AudioContext();
        }
    }

    function playSuccessSound() {
        initAudio();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        // A nice "ding" or "chime" chord (C6 arpeggio)
        osc.type = 'sine';
        const now = audioCtx.currentTime;
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
        osc.frequency.setValueAtTime(1046.50, now + 0.3); // C6

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

        osc.start(now);
        osc.stop(now + 0.8);
    }

    function playHorrorSound() {
        initAudio();
        const osc = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        // Low, dissonant drone
        osc.type = 'sawtooth';
        osc2.type = 'square';
        const now = audioCtx.currentTime;
        osc.frequency.setValueAtTime(65, now); // C2ish
        osc.frequency.exponentialRampToValueAtTime(50, now + 1.5);
        osc2.frequency.setValueAtTime(68, now); // Dissonant beating
        osc2.frequency.exponentialRampToValueAtTime(45, now + 1.5);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.5, now + 0.2); // Loud attack
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

        osc.start(now);
        osc2.start(now);
        osc.stop(now + 1.5);
        osc2.stop(now + 1.5);
    }


    // Create an array for the first 23 days: 5 'horror', 18 'normal'
    let earlyCards = Array(23).fill('normal');
    for (let i = 0; i < horrorCount; i++) {
        earlyCards[i] = 'horror';
    }

    // Shuffle only the first 23 days
    earlyCards = earlyCards.sort(() => Math.random() - 0.5);

    // Day 24 and 25 are guaranteed to be normal
    let cardTypes = [...earlyCards, 'normal', 'normal'];

    // Array of normal image paths
    const normalImages = [
        'assets/images/christmas.png',
        'assets/images/christmas_tree.png',
        'assets/images/christmas_snowman.png',
        'assets/images/christmas_reindeer.png',
        'assets/images/christmas_stocking.png'
    ];

    // Create cards
    for (let i = 1; i <= totalCards; i++) {
        const type = cardTypes[i - 1]; // 'normal' or 'horror'

        // Create elements
        const scene = document.createElement('div');
        scene.classList.add('card-scene');

        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.type = type; // Store the type in a data attribute

        // Add specific class for CSS targeting if it's a horror card
        if (type === 'horror') {
            card.classList.add('is-horror');
        }

        const front = document.createElement('div');
        front.classList.add('card-front', 'card-face'); // 'card-face'を追加して裏が透けないように
        front.textContent = i; // Day number

        const back = document.createElement('div');
        back.classList.add('card-back', 'card-face'); // 'card-face'を追加して裏が透けないように

        const img = document.createElement('img');
        // Set the image source based on the card type
        if (type === 'horror') {
            img.src = 'assets/images/horror.png';
            img.alt = 'Horror Image';
        } else {
            // Pick a random normal image
            const randomImg = normalImages[Math.floor(Math.random() * normalImages.length)];
            img.src = randomImg;
            img.alt = 'Christmas Image';
        }

        // Error handling if images fail to load
        img.onerror = function () {
            this.style.display = 'none';
        }

        // Assemble the card
        back.appendChild(img);
        card.appendChild(front);
        card.appendChild(back);
        scene.appendChild(card);
        calendarGrid.appendChild(scene);

        // Add Click Event Listener for Flip (Toggle)
        card.addEventListener('click', () => {
            const isFlipped = card.classList.contains('is-flipped');

            // Toggle flip state
            card.classList.toggle('is-flipped');

            // Play sound only when opening (not closing)
            if (!isFlipped) {
                // Play correct sound via Web Audio API
                if (type === 'horror') {
                    playHorrorSound();
                } else {
                    playSuccessSound();
                }
            }
        });
    }
});
