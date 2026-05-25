// Breaking Bad Style - Aminy i Aminokwasy - JavaScript
// System dźwięków
class SoundSystem {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
    }

    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playTone(frequency, duration = 0.1, type = 'sine') {
        if (!this.enabled) return;
        
        try {
            this.init();
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            // Łagodniejsze dźwięki
            gainNode.gain.setValueAtTime(0.05, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    playClick() {
        this.playTone(600, 0.08, 'sine');
    }

    playSuccess() {
        // Przyjemniejsza melodia sukcesu
        this.playTone(523.25, 0.15, 'sine'); // C
        setTimeout(() => this.playTone(659.25, 0.15, 'sine'), 120); // E
        setTimeout(() => this.playTone(783.99, 0.2, 'sine'), 240); // G
    }

    playError() {
        // Łagodniejszy dźwięk błędu
        this.playTone(300, 0.15, 'sine');
        setTimeout(() => this.playTone(250, 0.15, 'sine'), 100);
    }
}

const soundSystem = new SoundSystem();

// Canvas z animowanymi cząsteczkami - zoptymalizowany
class MoleculeCanvas {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.molecules = [];
        this.animationId = null;
        this.resize();
        this.init();
        
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        // Mniej cząsteczek dla lepszej wydajności
        for (let i = 0; i < 20; i++) {
            this.molecules.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.random() * 2 + 1.5,
                color: Math.random() > 0.5 ? 'rgba(0, 255, 136, 0.5)' : 'rgba(255, 230, 0, 0.5)'
            });
        }
        
        this.animate();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Rysowanie i aktualizacja cząsteczek
        this.molecules.forEach((mol, i) => {
            mol.x += mol.vx;
            mol.y += mol.vy;
            
            // Odbicie od krawędzi
            if (mol.x < 0 || mol.x > this.canvas.width) mol.vx *= -1;
            if (mol.y < 0 || mol.y > this.canvas.height) mol.vy *= -1;
            
            // Rysowanie cząsteczki
            this.ctx.beginPath();
            this.ctx.arc(mol.x, mol.y, mol.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = mol.color;
            this.ctx.fill();
            
            // Rysowanie połączeń tylko między najbliższymi cząsteczkami
            this.molecules.slice(i + 1).forEach(other => {
                const dx = mol.x - other.x;
                const dy = mol.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(mol.x, mol.y);
                    this.ctx.lineTo(other.x, other.y);
                    this.ctx.strokeStyle = `rgba(0, 255, 136, ${0.15 * (1 - distance / 120)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                }
            });
        });
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Inicjalizacja po załadowaniu strony
document.addEventListener('DOMContentLoaded', () => {
    // Background music
    const bgMusic = document.getElementById('bgMusic');
    bgMusic.volume = 0; // Start z cichą muzyką
    
    // Automatyczne odtwarzanie po pierwszej interakcji użytkownika
    let musicStarted = false;
    const startMusic = () => {
        if (!musicStarted) {
            bgMusic.play().catch(e => console.log('Autoplay blocked'));
            // Fade in muzyki
            let volume = 0;
            const fadeIn = setInterval(() => {
                if (volume < 0.15) {
                    volume += 0.01;
                    bgMusic.volume = Math.min(volume, 0.15);
                } else {
                    clearInterval(fadeIn);
                }
            }, 100);
            musicStarted = true;
        }
    };
    
    document.addEventListener('click', startMusic, { once: true });
    document.addEventListener('scroll', startMusic, { once: true });
    
    // Uruchom canvas z cząsteczkami
    new MoleculeCanvas('moleculeCanvas');
    
    // Animacja sekcji przy scrollowaniu - bez dźwięków
    const sections = document.querySelectorAll('.section');
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -80px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'sectionAppear 0.6s ease-out';
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));

    // Interaktywna reakcja chemiczna
    const reactBtn = document.getElementById('reactBtn');
    const products = document.getElementById('products');
    
    if (reactBtn && products) {
        reactBtn.addEventListener('click', () => {
            soundSystem.playSuccess();
            reactBtn.disabled = true;
            reactBtn.textContent = '⚡ Reakcja w toku...';
            
            setTimeout(() => {
                const product = products.querySelector('.product');
                product.classList.remove('hidden');
                product.classList.add('show');
                reactBtn.textContent = '✓ Reakcja zakończona!';
                
                setTimeout(() => {
                    reactBtn.disabled = false;
                    reactBtn.textContent = '🔄 Powtórz reakcję';
                    product.classList.remove('show');
                    product.classList.add('hidden');
                }, 3000);
            }, 1500);
        });
    }

    // Pływające molekuły w tle - zoptymalizowane
    const floatingContainer = document.getElementById('floatingMolecules');
    const molecules = ['NH₃', 'CH₃NH₂', 'C₆H₅NH₂', 'R-NH₂', 'N'];
    
    function createFloatingMolecule() {
        const molecule = document.createElement('div');
        molecule.className = 'floating-molecule';
        molecule.textContent = molecules[Math.floor(Math.random() * molecules.length)];
        molecule.style.left = Math.random() * 100 + '%';
        molecule.style.animationDuration = (22 + Math.random() * 8) + 's';
        molecule.style.animationDelay = Math.random() * 3 + 's';
        floatingContainer.appendChild(molecule);
        
        setTimeout(() => molecule.remove(), 32000);
    }

    // Mniej molekuł, rzadziej
    setInterval(createFloatingMolecule, 6000);
    for (let i = 0; i < 5; i++) {
        setTimeout(createFloatingMolecule, i * 1500);
    }

    // Quiz interaktywny
    const quizData = [
        {
            question: "Co to są aminy?",
            options: [
                "Pochodne amoniaku, gdzie wodór został zastąpiony grupą -R",
                "Związki zawierające tylko węgiel i wodór",
                "Sole kwasów organicznych",
                "Estry kwasów karboksylowych"
            ],
            correct: 0
        },
        {
            question: "Jaki kształt przyjmuje cząsteczka aminy?",
            options: [
                "Liniowy",
                "Płaski trójkąt",
                "Piramida trygonalna",
                "Tetraedr"
            ],
            correct: 2
        },
        {
            question: "Ile grup -R ma amina II-rzędowa?",
            options: [
                "Jedną",
                "Dwie",
                "Trzy",
                "Cztery"
            ],
            correct: 1
        },
        {
            question: "Jak nazywa się najprostsza amina aromatyczna?",
            options: [
                "Metanoamina",
                "Benzen",
                "Anilina",
                "Fenol"
            ],
            correct: 2
        },
        {
            question: "Dlaczego aminy mają charakter zasadowy?",
            options: [
                "Bo zawierają wodór",
                "Bo mają wolną parę elektronową na azocie",
                "Bo są pochodnymi kwasów",
                "Bo zawierają tlen"
            ],
            correct: 1
        }
    ];

    let currentQuestion = 0;
    let score = 0;
    let answered = false;

    const quizQuestion = document.getElementById('quizQuestion');
    const quizOptions = document.getElementById('quizOptions');
    const nextBtn = document.getElementById('nextBtn');
    const scoreDisplay = document.getElementById('score');
    const questionNumDisplay = document.getElementById('questionNum');
    const quizResult = document.getElementById('quizResult');

    function loadQuestion() {
        if (currentQuestion >= quizData.length) {
            showFinalResult();
            return;
        }

        answered = false;
        const data = quizData[currentQuestion];
        quizQuestion.textContent = data.question;
        quizOptions.innerHTML = '';
        nextBtn.style.display = 'none';

        data.options.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'quiz-option';
            optionDiv.textContent = option;
            optionDiv.addEventListener('click', () => selectOption(index, optionDiv));
            quizOptions.appendChild(optionDiv);
        });

        questionNumDisplay.textContent = currentQuestion + 1;
    }

    function selectOption(index, element) {
        if (answered) return;
        answered = true;

        const correctIndex = quizData[currentQuestion].correct;
        const allOptions = document.querySelectorAll('.quiz-option');

        if (index === correctIndex) {
            element.classList.add('correct');
            score++;
            scoreDisplay.textContent = score;
            soundSystem.playSuccess();
        } else {
            element.classList.add('wrong');
            allOptions[correctIndex].classList.add('correct');
            soundSystem.playError();
        }

        allOptions.forEach(opt => opt.style.pointerEvents = 'none');
        nextBtn.style.display = 'block';
    }

    function showFinalResult() {
        quizQuestion.textContent = 'Quiz zakończony!';
        quizOptions.innerHTML = '';
        nextBtn.style.display = 'none';

        const percentage = (score / quizData.length) * 100;
        let resultClass = 'poor';
        let resultText = '';

        if (percentage >= 80) {
            resultClass = 'excellent';
            resultText = `🎉 Brawo! Zdobyłeś ${score}/${quizData.length} punktów! Jesteś mistrzem chemii!`;
        } else if (percentage >= 60) {
            resultClass = 'good';
            resultText = `👍 Nieźle! Zdobyłeś ${score}/${quizData.length} punktów. Jeszcze trochę nauki i będzie perfekcyjnie!`;
        } else {
            resultClass = 'poor';
            resultText = `📚 Zdobyłeś ${score}/${quizData.length} punktów. Warto przejrzeć materiał jeszcze raz!`;
        }

        quizResult.className = `quiz-result ${resultClass}`;
        quizResult.textContent = resultText;

        const restartBtn = document.createElement('button');
        restartBtn.className = 'quiz-btn';
        restartBtn.textContent = '🔄 Spróbuj ponownie';
        restartBtn.addEventListener('click', () => {
            currentQuestion = 0;
            score = 0;
            scoreDisplay.textContent = '0';
            quizResult.textContent = '';
            quizResult.className = 'quiz-result';
            loadQuestion();
        });
        quizResult.appendChild(restartBtn);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentQuestion++;
            loadQuestion();
        });
    }

    loadQuestion();

    // Animacje dla kart aplikacji
    const appCards = document.querySelectorAll('.app-card');
    appCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            soundSystem.playTone(600, 0.03);
        });

        card.addEventListener('click', () => {
            soundSystem.playClick();
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
                card.style.transform = 'translateY(-15px) scale(1.05)';
            }, 100);
        });
    });

    // Animacje dla kart rzędowości
    const orderCards = document.querySelectorAll('.order-card');
    orderCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            soundSystem.playTone(500, 0.03);
        });
    });

    // Animacje dla elementów okresowych
    const elements = document.querySelectorAll('.element');
    elements.forEach(element => {
        element.addEventListener('click', () => {
            soundSystem.playClick();
            element.style.animation = 'none';
            setTimeout(() => {
                element.style.animation = 'elementFloat 3s ease-in-out infinite';
            }, 10);
        });
    });

    // Przycisk kontroli dźwięku
    const soundToggle = document.createElement('button');
    soundToggle.innerHTML = '🔊';
    soundToggle.title = 'Włącz/wyłącz efekty dźwiękowe';
    soundToggle.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
        color: #0a0a0a;
        border: 3px solid #00ff88;
        font-size: 1.8rem;
        cursor: pointer;
        z-index: 10000;
        box-shadow: 0 4px 20px rgba(0, 255, 136, 0.6);
        transition: all 0.3s ease;
    `;

    soundToggle.addEventListener('click', () => {
        soundSystem.enabled = !soundSystem.enabled;
        soundToggle.innerHTML = soundSystem.enabled ? '🔊' : '🔇';
        soundToggle.style.background = soundSystem.enabled 
            ? 'linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)' 
            : 'linear-gradient(135deg, #666 0%, #444 100%)';
        if (soundSystem.enabled) soundSystem.playSuccess();
    });

    soundToggle.addEventListener('mouseenter', () => {
        soundToggle.style.transform = 'scale(1.15)';
        if (soundSystem.enabled) soundSystem.playTone(600, 0.03);
    });

    soundToggle.addEventListener('mouseleave', () => {
        soundToggle.style.transform = 'scale(1)';
    });

    document.body.appendChild(soundToggle);

    // Przycisk kontroli muzyki
    const musicToggle = document.createElement('button');
    musicToggle.innerHTML = '🎵';
    musicToggle.title = 'Włącz/wyłącz muzykę Breaking Bad';
    musicToggle.style.cssText = `
        position: fixed;
        bottom: 90px;
        right: 20px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #ffe600 0%, #ffcc00 100%);
        color: #0a0a0a;
        border: 3px solid #ffe600;
        font-size: 1.8rem;
        cursor: pointer;
        z-index: 10000;
        box-shadow: 0 4px 20px rgba(255, 230, 0, 0.6);
        transition: all 0.3s ease;
    `;

    let musicPlaying = false;
    musicToggle.addEventListener('click', () => {
        if (musicPlaying) {
            // Fade out
            let volume = bgMusic.volume;
            const fadeOut = setInterval(() => {
                if (volume > 0) {
                    volume -= 0.02;
                    bgMusic.volume = Math.max(volume, 0);
                } else {
                    bgMusic.pause();
                    clearInterval(fadeOut);
                }
            }, 50);
            musicToggle.innerHTML = '🎵';
            musicToggle.style.background = 'linear-gradient(135deg, #666 0%, #444 100%)';
        } else {
            bgMusic.play().catch(e => console.log('Cannot play music'));
            // Fade in
            let volume = 0;
            const fadeIn = setInterval(() => {
                if (volume < 0.15) {
                    volume += 0.01;
                    bgMusic.volume = Math.min(volume, 0.15);
                } else {
                    clearInterval(fadeIn);
                }
            }, 50);
            musicToggle.innerHTML = '🎶';
            musicToggle.style.background = 'linear-gradient(135deg, #ffe600 0%, #ffcc00 100%)';
        }
        musicPlaying = !musicPlaying;
        soundSystem.playClick();
    });

    musicToggle.addEventListener('mouseenter', () => {
        musicToggle.style.transform = 'scale(1.15)';
        if (soundSystem.enabled) soundSystem.playTone(500, 0.03);
    });

    musicToggle.addEventListener('mouseleave', () => {
        musicToggle.style.transform = 'scale(1)';
    });

    document.body.appendChild(musicToggle);

    console.log('🧪 Breaking Bad Chemistry - Prezentacja załadowana!');
    console.log('💚 Autorstwa: Roger S. - Klasa 3 LO');
});
