class AdvancedTypingTest {
    constructor() {
        this.testTexts = [
            "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is commonly used for typing practice. It helps improve finger dexterity and familiarizes typists with all keyboard letters.",
            "In the heart of every winter, there is a quivering spring, and behind the veil of each night, there awaits a smiling dawn. Life is not about waiting for storms to pass, but learning to dance in the rain while embracing each moment.",
            "Technology has revolutionized the way we communicate, work, and live our daily lives. From smartphones to artificial intelligence, these innovations continue to shape our future in ways we never imagined possible just decades ago.",
            "Success is not final, failure is not fatal, it is the courage to continue that counts. The greatest glory in living lies not in never falling, but in rising every time we fall and continuing forward despite obstacles.",
            "Education is the most powerful weapon which you can use to change the world. Knowledge has the power to transform lives, break barriers, and create opportunities that would otherwise remain impossible to achieve.",
            "The art of writing is the art of discovering what you believe. Every great story begins with a single word, a single sentence, and the courage to continue writing even when the path forward seems unclear.",
            "Climate change represents one of the most pressing challenges of our time. It requires global cooperation, innovative solutions, and immediate action to ensure a sustainable future for generations to come.",
            "Friendship is the only cement that will ever hold the world together. True friends are those who stick by you through thick and thin, celebrate your successes, and help you overcome life's greatest challenges."
        ];
        
        this.benchmarkText = "The Constitution of the United States established America as a federal republic based on democratic principles. The document outlines the structure of government with three branches: executive, legislative, and judicial. Each branch has specific powers and responsibilities, creating a system of checks and balances. The Bill of Rights, consisting of the first ten amendments, guarantees fundamental freedoms such as speech, religion, and press. These rights protect individual liberty while maintaining order in society. The Constitution has been amended twenty-seven times since its ratification, demonstrating its ability to adapt to changing times while preserving core democratic values.";
        
        this.gameTexts = {
            'word-race': ["speed", "quick", "fast", "race", "type", "word", "jump", "run", "fly", "dash"],
            'accuracy-challenge': ["precision", "accurate", "careful", "exact", "correct", "perfect", "flawless", "meticulous"],
            'speed-burst': ["go", "now", "fast", "quick", "speed", "rush", "burst", "zoom", "dash", "swift"]
        };
        
        this.userHistory = JSON.parse(localStorage.getItem('typingTestHistory') || '[]');
        this.settings = JSON.parse(localStorage.getItem('typingTestSettings') || '{"theme": "default", "fontSize": 18, "soundEffects": true, "keyboardGuide": false, "wpmGoal": 40}');
        this.detailedStats = JSON.parse(localStorage.getItem('detailedTypingStats') || '{"keyFrequency": {}, "errorPatterns": {}, "speedProgress": []}');
        
        this.currentTest = {
            text: '',
            displayText: '',
            startTime: null,
            endTime: null,
            duration: 60,
            mode: 'test',
            isRunning: false,
            timerInterval: null,
            currentPosition: 0,
            correctChars: 0,
            incorrectChars: 0,
            totalChars: 0,
            actualTestDuration: 0,
            keystrokes: [],
            errors: {},
            currentGame: null,
            gameScore: 0,
            currentWordIndex: 0
        };
        
        this.initializeElements();
        this.bindEvents();
        this.applySettings();
        this.loadInitialText();
    }
    
    initializeElements() {
        this.textDisplay = document.getElementById('textDisplay');
        this.typingInput = document.getElementById('typingInput');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.retakeBtn = document.getElementById('retakeBtn');
        this.certificateBtn = document.getElementById('certificateBtn');
        this.resultsDiv = document.getElementById('results');
        this.progressFill = document.getElementById('progressFill');
        
        // Stats elements
        this.wpmDisplay = document.getElementById('wpm');
        this.accuracyDisplay = document.getElementById('accuracy');
        this.timerDisplay = document.getElementById('timer');
        
        // Results elements
        this.finalWpm = document.getElementById('finalWpm');
        this.finalAccuracy = document.getElementById('finalAccuracy');
        this.charactersTyped = document.getElementById('charactersTyped');
        this.correctChars = document.getElementById('correctChars');
        this.incorrectChars = document.getElementById('incorrectChars');
        this.totalTime = document.getElementById('totalTime');
        this.performanceLevel = document.getElementById('performanceLevel');
        
        // Advanced features
        this.advancedOptions = document.getElementById('advancedOptions');
        this.customTextSection = document.getElementById('customTextSection');
        this.gameSelection = document.getElementById('gameSelection');
        this.customTextInput = document.getElementById('customTextInput');
        this.settingsPanel = document.getElementById('settingsPanel');
        this.keyboardGuide = document.getElementById('keyboardGuide');
        this.detailedStatsPanel = document.getElementById('detailedStats');
        
        // Settings elements
        this.themeSelect = document.getElementById('themeSelect');
        this.fontSizeSlider = document.getElementById('fontSizeSlider');
        this.fontSizeValue = document.getElementById('fontSizeValue');
        this.soundToggle = document.getElementById('soundToggle');
        this.keyboardGuideToggle = document.getElementById('keyboardGuideToggle');
        this.wpmGoalInput = document.getElementById('wpmGoal');
    }
    
    bindEvents() {
        // Duration buttons
        document.querySelectorAll('.duration-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentTest.duration = parseInt(e.target.dataset.duration);
                this.timerDisplay.textContent = this.currentTest.duration;
                this.resetTest();
            });
        });
        
        // Mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentTest.mode = e.target.dataset.mode;
                this.showModeOptions();
                this.resetTest();
            });
        });
        
        // Game buttons
        document.querySelectorAll('.game-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentTest.currentGame = e.target.dataset.game;
                this.loadGameText();
            });
        });
        
        // Control buttons
        this.startBtn.addEventListener('click', () => this.startTest());
        this.resetBtn.addEventListener('click', () => this.resetTest());
        this.retakeBtn.addEventListener('click', () => this.resetTest());
        this.certificateBtn.addEventListener('click', () => this.generateCertificate());
        
        // Custom text
        document.getElementById('useCustomTextBtn').addEventListener('click', () => this.useCustomText());
        
        // Settings
        document.getElementById('settingsBtn').addEventListener('click', () => this.showSettings());
        document.getElementById('closeSettingsBtn').addEventListener('click', () => this.hideSettings());
        
        // Settings controls
        this.themeSelect.addEventListener('change', () => this.updateSettings());
        this.fontSizeSlider.addEventListener('input', () => this.updateFontSize());
        this.soundToggle.addEventListener('change', () => this.updateSettings());
        this.keyboardGuideToggle.addEventListener('change', () => this.updateSettings());
        this.wpmGoalInput.addEventListener('change', () => this.updateSettings());
        
        // Advanced features
        document.getElementById('exportResultsBtn').addEventListener('click', () => this.exportResults());
        document.getElementById('viewStatsBtn').addEventListener('click', () => this.showDetailedStats());
        document.getElementById('closeStatsBtn').addEventListener('click', () => this.hideDetailedStats());
        
        // Typing input
        this.typingInput.addEventListener('input', (e) => this.handleTyping(e));
        this.typingInput.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.typingInput.addEventListener('keyup', (e) => this.handleKeyUp(e));
        this.typingInput.addEventListener('focus', () => {
            if (!this.currentTest.isRunning && this.currentTest.mode === 'test') {
                this.startTest();
            }
        });
    }
    
    showModeOptions() {
        this.advancedOptions.style.display = 'none';
        this.customTextSection.style.display = 'none';
        this.gameSelection.style.display = 'none';
        
        if (this.currentTest.mode === 'custom') {
            this.advancedOptions.style.display = 'block';
            this.customTextSection.style.display = 'block';
        } else if (this.currentTest.mode === 'game') {
            this.advancedOptions.style.display = 'block';
            this.gameSelection.style.display = 'block';
        }
    }
    
    useCustomText() {
        const customText = this.customTextInput.value.trim();
        if (customText) {
            this.currentTest.text = customText;
            this.currentTest.displayText = customText;
            this.displayText();
            this.advancedOptions.style.display = 'none';
        }
    }
    
    loadGameText() {
        const gameWords = this.gameTexts[this.currentTest.currentGame];
        
        if (this.currentTest.currentGame === 'word-race') {
            // Shuffle words for variety
            const shuffled = [...gameWords].sort(() => Math.random() - 0.5);
            this.currentTest.text = shuffled.join(' ');
            this.currentTest.displayText = shuffled.join(' ');
            this.currentTest.duration = 60; // 1 minute for word race
        } else if (this.currentTest.currentGame === 'accuracy-challenge') {
            // Use complex words for accuracy focus
            const complexWords = gameWords.filter(word => word.length > 6);
            this.currentTest.text = complexWords.slice(0, 5).join(' ');
            this.currentTest.displayText = complexWords.slice(0, 5).join(' ');
            this.currentTest.duration = 120; // 2 minutes for accuracy
        } else if (this.currentTest.currentGame === 'speed-burst') {
            // Short words for speed
            const shortWords = gameWords.filter(word => word.length <= 4);
            this.currentTest.text = shortWords.slice(0, 8).join(' ');
            this.currentTest.displayText = shortWords.slice(0, 8).join(' ');
            this.currentTest.duration = 30; // 30 seconds for speed burst
        }
        
        this.timerDisplay.textContent = this.currentTest.duration;
        this.displayText();
        this.advancedOptions.style.display = 'none';
    }
    
    applySettings() {
        // Apply theme
        document.body.className = '';
        if (this.settings.theme !== 'default') {
            document.body.classList.add(this.settings.theme + '-theme');
        }
        
        // Apply font size
        this.textDisplay.style.fontSize = this.settings.fontSize + 'px';
        this.typingInput.style.fontSize = this.settings.fontSize + 'px';
        
        // Show/hide keyboard guide
        this.keyboardGuide.style.display = this.settings.keyboardGuide ? 'block' : 'none';
        
        // Update UI controls
        if (this.themeSelect) this.themeSelect.value = this.settings.theme;
        if (this.fontSizeSlider) this.fontSizeSlider.value = this.settings.fontSize;
        if (this.fontSizeValue) this.fontSizeValue.textContent = this.settings.fontSize + 'px';
        if (this.soundToggle) this.soundToggle.checked = this.settings.soundEffects;
        if (this.keyboardGuideToggle) this.keyboardGuideToggle.checked = this.settings.keyboardGuide;
        if (this.wpmGoalInput) this.wpmGoalInput.value = this.settings.wpmGoal;
    }
    
    updateSettings() {
        this.settings.theme = this.themeSelect.value;
        this.settings.soundEffects = this.soundToggle.checked;
        this.settings.keyboardGuide = this.keyboardGuideToggle.checked;
        this.settings.wpmGoal = parseInt(this.wpmGoalInput.value);
        
        localStorage.setItem('typingTestSettings', JSON.stringify(this.settings));
        this.applySettings();
    }
    
    updateFontSize() {
        this.settings.fontSize = parseInt(this.fontSizeSlider.value);
        this.fontSizeValue.textContent = this.settings.fontSize + 'px';
        this.updateSettings();
    }
    
    showSettings() {
        this.settingsPanel.style.display = 'block';
    }
    
    hideSettings() {
        this.settingsPanel.style.display = 'none';
    }
    
    playSound(type) {
        if (!this.settings.soundEffects) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Different frequencies for different events
            switch(type) {
                case 'correct':
                    oscillator.frequency.value = 800;
                    oscillator.type = 'sine';
                    break;
                case 'incorrect':
                    oscillator.frequency.value = 200;
                    oscillator.type = 'sawtooth';
                    break;
                case 'complete':
                    oscillator.frequency.value = 1000;
                    oscillator.type = 'triangle';
                    break;
                case 'start':
                    oscillator.frequency.value = 600;
                    oscillator.type = 'sine';
                    break;
                default:
                    oscillator.frequency.value = 400;
                    oscillator.type = 'sine';
            }
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.15);
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    highlightKey(char) {
        if (!this.settings.keyboardGuide) return;
        
        const keys = document.querySelectorAll('.key');
        keys.forEach(key => key.classList.remove('active'));
        
        // Handle special characters
        let searchChar = char.toLowerCase();
        if (char === ' ') searchChar = 'space';
        
        const targetKey = Array.from(keys).find(key => {
            const keyText = key.textContent.toLowerCase();
            return keyText === searchChar || 
                   (searchChar === 'space' && keyText === ' ') ||
                   (keyText === char.toLowerCase());
        });
        
        if (targetKey) {
            targetKey.classList.add('active');
            setTimeout(() => targetKey.classList.remove('active'), 300);
        }
    }
    
    loadInitialText() {
        if (this.currentTest.duration === 120 && this.currentTest.mode === 'test') {
            this.currentTest.text = this.benchmarkText;
            this.currentTest.displayText = this.benchmarkText;
        } else if (this.currentTest.mode === 'game' && this.currentTest.currentGame) {
            this.loadGameText();
            return;
        } else {
            const randomIndex = Math.floor(Math.random() * this.testTexts.length);
            this.currentTest.text = this.testTexts[randomIndex];
            this.currentTest.displayText = this.currentTest.text;
        }
        this.displayText();
    }
    
    addMoreText() {
        if (this.currentTest.mode === 'test') {
            if (this.currentTest.duration === 120) {
                this.currentTest.displayText += ' ' + this.benchmarkText;
            } else {
                const randomIndex = Math.floor(Math.random() * this.testTexts.length);
                this.currentTest.displayText += ' ' + this.testTexts[randomIndex];
            }
            this.displayText();
        }
    }
    
    displayText() {
        const text = this.currentTest.displayText;
        const typedText = this.typingInput.value;
        let displayHTML = '';
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            // Escape HTML characters for security
            const safeChar = char.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            
            if (i < typedText.length) {
                if (typedText[i] === char) {
                    displayHTML += `<span class="correct">${safeChar}</span>`;
                } else {
                    displayHTML += `<span class="incorrect">${safeChar}</span>`;
                }
            } else if (i === typedText.length) {
                displayHTML += `<span class="current">${safeChar}</span>`;
            } else {
                displayHTML += `<span class="pending">${safeChar}</span>`;
            }
        }
        
        this.textDisplay.innerHTML = displayHTML;
    }
    
    startTest() {
        if (this.currentTest.isRunning) return;
        
        this.currentTest.isRunning = true;
        this.currentTest.startTime = new Date();
        this.typingInput.disabled = false;
        this.typingInput.focus();
        this.startBtn.style.display = 'none';
        this.resetBtn.style.display = 'inline-block';
        this.resultsDiv.style.display = 'none';
        
        this.playSound('start');
        
        if (this.currentTest.mode === 'test' || this.currentTest.mode === 'game') {
            this.startTimer();
        }
    }
    
    startTimer() {
        let timeLeft = this.currentTest.duration;
        this.timerDisplay.textContent = timeLeft;
        
        this.currentTest.timerInterval = setInterval(() => {
            timeLeft--;
            this.timerDisplay.textContent = timeLeft;
            
            const progress = ((this.currentTest.duration - timeLeft) / this.currentTest.duration) * 100;
            this.progressFill.style.width = `${progress}%`;
            
            if (timeLeft <= 0) {
                this.endTest();
            }
        }, 1000);
    }
    
    handleTyping(e) {
        if (!this.currentTest.isRunning) return;
        
        const typedText = e.target.value;
        const displayText = this.currentTest.displayText;
        
        if (typedText.length >= displayText.length - 10 && this.currentTest.mode === 'test') {
            this.addMoreText();
        }
        
        if (this.currentTest.mode === 'practice' && typedText.length > displayText.length) {
            e.target.value = typedText.substring(0, displayText.length);
            this.endTest();
            return;
        }
        
        this.currentTest.currentPosition = typedText.length;
        this.calculateStats();
        this.displayText();
        
        // Game specific logic
        if (this.currentTest.mode === 'game' && this.currentTest.currentGame === 'speed-burst') {
            if (typedText.length === displayText.length) {
                this.currentTest.gameScore++;
                this.loadGameText();
                this.typingInput.value = '';
            }
        }
    }
    
    handleKeyDown(e) {
        if (this.currentTest.mode === 'test' && (e.ctrlKey || e.metaKey)) {
            if (e.key === 'v' || e.key === 'c' || e.key === 'x') {
                e.preventDefault();
            }
        }
        
        // Record keystroke timing
        this.currentTest.keystrokes.push({
            key: e.key,
            timestamp: Date.now(),
            correct: null
        });
        
        this.highlightKey(e.key);
    }
    
    handleKeyUp(e) {
        const typedText = this.typingInput.value;
        const targetText = this.currentTest.displayText;
        const currentIndex = typedText.length - 1;
        
        if (currentIndex >= 0 && currentIndex < targetText.length) {
            const isCorrect = typedText[currentIndex] === targetText[currentIndex];
            
            if (isCorrect) {
                this.playSound('correct');
            } else {
                this.playSound('incorrect');
                // Track error patterns
                const expectedChar = targetText[currentIndex];
                const typedChar = typedText[currentIndex];
                const errorKey = `${expectedChar}->${typedChar}`;
                this.currentTest.errors[errorKey] = (this.currentTest.errors[errorKey] || 0) + 1;
            }
            
            // Update keystroke record
            if (this.currentTest.keystrokes.length > 0) {
                this.currentTest.keystrokes[this.currentTest.keystrokes.length - 1].correct = isCorrect;
            }
            
            // Update detailed stats
            this.detailedStats.keyFrequency[e.key] = (this.detailedStats.keyFrequency[e.key] || 0) + 1;
        }
    }
    
    calculateStats() {
        const typedText = this.typingInput.value;
        const targetText = this.currentTest.displayText;
        
        let correctChars = 0;
        let incorrectChars = 0;
        
        for (let i = 0; i < typedText.length; i++) {
            if (i < targetText.length && typedText[i] === targetText[i]) {
                correctChars++;
            } else {
                incorrectChars++;
            }
        }
        
        this.currentTest.correctChars = correctChars;
        this.currentTest.incorrectChars = incorrectChars;
        this.currentTest.totalChars = typedText.length;
        
        const timeElapsed = this.currentTest.startTime ? 
            (new Date() - this.currentTest.startTime) / 1000 / 60 : 0;
        const wpm = timeElapsed > 0 ? Math.round((correctChars / 5) / timeElapsed) : 0;
        
        const accuracy = typedText.length > 0 ? 
            Math.round((correctChars / typedText.length) * 100) : 100;
        
        this.wpmDisplay.textContent = wpm;
        this.accuracyDisplay.textContent = `${accuracy}%`;
        
        // Goal tracking
        if (wpm >= this.settings.wpmGoal && wpm > 0) {
            this.wpmDisplay.style.color = '#28a745';
        } else {
            this.wpmDisplay.style.color = '#667eea';
        }
    }
    
    endTest() {
        this.currentTest.isRunning = false;
        this.currentTest.endTime = new Date();
        this.currentTest.actualTestDuration = (this.currentTest.endTime - this.currentTest.startTime) / 1000;
        clearInterval(this.currentTest.timerInterval);
        
        this.typingInput.disabled = true;
        this.playSound('complete');
        this.showResults();
    }
    
    showResults() {
        const totalTime = this.currentTest.actualTestDuration;
        const wpm = Math.round((this.currentTest.correctChars / 5) / (totalTime / 60));
        const accuracy = this.currentTest.totalChars > 0 ? 
            Math.round((this.currentTest.correctChars / this.currentTest.totalChars) * 100) : 100;
        
        this.saveTestResult(wpm, accuracy, this.currentTest.duration, this.currentTest.mode);
        this.updateDetailedStats(wpm, accuracy);
        
        this.finalWpm.textContent = wpm;
        this.finalAccuracy.textContent = `${accuracy}%`;
        this.charactersTyped.textContent = this.currentTest.totalChars;
        this.correctChars.textContent = this.currentTest.correctChars;
        this.incorrectChars.textContent = this.currentTest.incorrectChars;
        this.totalTime.textContent = `${Math.round(totalTime)}s`;
        
        this.displayPerformanceLevel(wpm, accuracy);
        
        if (this.currentTest.duration === 300 && totalTime >= 295) {
            this.certificateBtn.style.display = 'inline-block';
        }
        
        this.resultsDiv.style.display = 'block';
        this.resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }
    
    saveTestResult(wpm, accuracy, duration, mode) {
        const result = {
            date: new Date().toISOString(),
            wpm: wpm,
            accuracy: accuracy,
            duration: duration,
            mode: mode,
            benchmark: duration === 120 && mode === 'test',
            actualDuration: this.currentTest.actualTestDuration,
            errors: { ...this.currentTest.errors },
            keystrokes: this.currentTest.keystrokes.length
        };
        
        this.userHistory.push(result);
        if (this.userHistory.length > 50) {
            this.userHistory = this.userHistory.slice(-50);
        }
        localStorage.setItem('typingTestHistory', JSON.stringify(this.userHistory));
    }
    
    updateDetailedStats(wpm, accuracy) {
        this.detailedStats.speedProgress.push({
            date: new Date().toISOString(),
            wpm: wpm,
            accuracy: accuracy
        });
        
        // Merge error patterns
        Object.keys(this.currentTest.errors).forEach(errorKey => {
            this.detailedStats.errorPatterns[errorKey] = 
                (this.detailedStats.errorPatterns[errorKey] || 0) + this.currentTest.errors[errorKey];
        });
        
        if (this.detailedStats.speedProgress.length > 100) {
            this.detailedStats.speedProgress = this.detailedStats.speedProgress.slice(-100);
        }
        
        localStorage.setItem('detailedTypingStats', JSON.stringify(this.detailedStats));
    }
    
    getBenchmarkComparison(wpm, duration, mode) {
        const relevantTests = this.userHistory.filter(test => 
            test.duration === duration && test.mode === mode
        );
        
        if (relevantTests.length === 0) {
            return 'This is your first test of this type!';
        }
        
        const previousWpms = relevantTests.map(test => test.wpm);
        const averageWpm = previousWpms.reduce((a, b) => a + b, 0) / previousWpms.length;
        const bestWpm = Math.max(...previousWpms);
        
        let comparison = `<div class="benchmark-stats">`;
        comparison += `<p><strong>Your History:</strong></p>`;
        comparison += `<p>Tests taken: ${relevantTests.length} | Average: ${Math.round(averageWpm)} WPM | Best: ${bestWpm} WPM</p>`;
        
        if (wpm > averageWpm) {
            comparison += `<p style="color: #28a745;">📈 Above your average (+${Math.round(wpm - averageWpm)} WPM)</p>`;
        } else {
            comparison += `<p style="color: #dc3545;">📉 Below your average (-${Math.round(averageWpm - wpm)} WPM)</p>`;
        }
        
        if (wpm === bestWpm) {
            comparison += '<p style="color: #007bff;">🏆 New personal best!</p>';
        } else if (wpm > bestWpm * 0.9) {
            comparison += `<p>🎯 Close to your best (${bestWpm} WPM)</p>`;
        }
        
        comparison += `</div>`;
        return comparison;
    }
    
    getGlobalPercentile(wpm) {
        if (wpm < 20) return 25;
        if (wpm < 35) return 50;
        if (wpm < 50) return 75;
        if (wpm < 65) return 90;
        if (wpm < 80) return 95;
        return 99;
    }
    
    displayPerformanceLevel(wpm, accuracy) {
        let level = '';
        let description = '';
        
        if (wpm < 20) {
            level = 'Beginner';
            description = 'Keep practicing! Focus on accuracy before speed.';
        } else if (wpm < 40) {
            level = 'Intermediate';
            description = 'Good progress! Continue practicing to improve speed.';
        } else if (wpm < 60) {
            level = 'Advanced';
            description = 'Excellent typing skills! You type faster than most people.';
        } else if (wpm < 80) {
            level = 'Expert';
            description = 'Outstanding! You have professional-level typing skills.';
        } else {
            level = 'Master';
            description = 'Incredible! You are among the fastest typists in the world.';
        }
        
        const percentile = this.getGlobalPercentile(wpm);
        const benchmarkText = this.getBenchmarkComparison(wpm, this.currentTest.duration, this.currentTest.mode);
        
        let testTypeLabel = '';
        if (this.currentTest.duration === 120 && this.currentTest.mode === 'test') {
            testTypeLabel = '<div class="benchmark-label">📊 STANDARDIZED BENCHMARK TEST</div>';
        }
        
        let goalStatus = '';
        if (wpm >= this.settings.wpmGoal) {
            goalStatus = `<p style="color: #28a745;">🎯 Goal achieved! (Target: ${this.settings.wpmGoal} WPM)</p>`;
        } else {
            goalStatus = `<p>🎯 Progress toward goal: ${wpm}/${this.settings.wpmGoal} WPM</p>`;
        }
        
        this.performanceLevel.innerHTML = `
            ${testTypeLabel}
            <div class="performance-badge ${level.toLowerCase()}">
                <h4>${level} Typist</h4>
                <p>${description}</p>
                <div class="benchmark">
                    <strong>Your Speed:</strong> ${wpm} WPM | 
                    <strong>Accuracy:</strong> ${accuracy}% |
                    <strong>Percentile:</strong> ${percentile}th
                </div>
                ${goalStatus}
            </div>
            <div class="comparison-section">
                ${benchmarkText}
            </div>
        `;
    }
    
    exportResults() {
        const summary = {
            totalTests: this.userHistory.length,
            averageWPM: this.userHistory.length > 0 ? Math.round(this.userHistory.reduce((sum, test) => sum + test.wpm, 0) / this.userHistory.length) : 0,
            bestWPM: this.userHistory.length > 0 ? Math.max(...this.userHistory.map(test => test.wpm)) : 0,
            averageAccuracy: this.userHistory.length > 0 ? Math.round(this.userHistory.reduce((sum, test) => sum + test.accuracy, 0) / this.userHistory.length) : 0
        };
        
        const data = {
            summary: summary,
            testHistory: this.userHistory,
            detailedStats: this.detailedStats,
            settings: this.settings,
            exportDate: new Date().toISOString()
        };
        
        try {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `typing-test-results-${new Date().toISOString().split('T')[0]}.json`;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            alert('Results exported successfully!');
        } catch (error) {
            console.error('Export failed:', error);
            alert('Export failed. Please try again.');
        }
    }
    
    showDetailedStats() {
        this.renderErrorAnalysis();
        this.renderSpeedChart();
        this.renderKeyFrequency();
        this.renderProgressTracking();
        this.detailedStatsPanel.style.display = 'block';
    }
    
    hideDetailedStats() {
        this.detailedStatsPanel.style.display = 'none';
    }
    
    renderErrorAnalysis() {
        const errorDiv = document.getElementById('errorAnalysis');
        const errors = this.detailedStats.errorPatterns;
        const sortedErrors = Object.entries(errors).sort((a, b) => b[1] - a[1]).slice(0, 10);
        
        if (sortedErrors.length === 0) {
            errorDiv.innerHTML = '<p>No error patterns recorded yet.</p>';
            return;
        }
        
        let html = '<div class="error-list">';
        sortedErrors.forEach(([pattern, count]) => {
            const [expected, typed] = pattern.split('->');
            html += `<div class="error-item">
                <span class="error-pattern">"${expected}" → "${typed}"</span>
                <span class="error-count">${count} times</span>
            </div>`;
        });
        html += '</div>';
        errorDiv.innerHTML = html;
    }
    
    renderSpeedChart() {
        const canvas = document.getElementById('speedChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const progress = this.detailedStats.speedProgress.slice(-20);
        
        canvas.width = canvas.offsetWidth;
        canvas.height = 150;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (progress.length < 2) {
            ctx.fillStyle = '#666';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Complete more tests to see progress chart', canvas.width/2, canvas.height/2);
            return;
        }
        
        const maxWpm = Math.max(...progress.map(p => p.wpm), 50);
        const minWpm = Math.min(...progress.map(p => p.wpm), 0);
        const range = Math.max(maxWpm - minWpm, 10);
        
        // Draw grid lines
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        for (let i = 1; i < 5; i++) {
            const y = (i / 5) * (canvas.height - 40) + 20;
            ctx.beginPath();
            ctx.moveTo(20, y);
            ctx.lineTo(canvas.width - 20, y);
            ctx.stroke();
        }
        
        // Draw the line
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        progress.forEach((point, index) => {
            const x = (index / (progress.length - 1)) * (canvas.width - 40) + 20;
            const y = canvas.height - 20 - ((point.wpm - minWpm) / range) * (canvas.height - 40);
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
            
            // Draw data points
            ctx.fillStyle = '#007bff';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        ctx.stroke();
        
        // Add labels
        ctx.fillStyle = '#333';
        ctx.font = '11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`${Math.round(maxWpm)} WPM`, 5, 15);
        ctx.fillText(`${Math.round(minWpm)} WPM`, 5, canvas.height - 5);
        
        // Add recent/latest indicator
        if (progress.length > 0) {
            const latest = progress[progress.length - 1];
            ctx.fillStyle = '#28a745';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'right';
            ctx.fillText(`Latest: ${latest.wpm} WPM`, canvas.width - 5, 15);
        }
    }
    
    renderKeyFrequency() {
        const freqDiv = document.getElementById('keyFrequency');
        const frequency = this.detailedStats.keyFrequency;
        const sortedKeys = Object.entries(frequency).sort((a, b) => b[1] - a[1]).slice(0, 10);
        
        if (sortedKeys.length === 0) {
            freqDiv.innerHTML = '<p>No key frequency data yet.</p>';
            return;
        }
        
        let html = '<div class="freq-list">';
        sortedKeys.forEach(([key, count]) => {
            const displayKey = key === ' ' ? 'Space' : key.toUpperCase();
            html += `<div class="freq-item">
                <span class="freq-key">${displayKey}</span>
                <span class="freq-count">${count}</span>
            </div>`;
        });
        html += '</div>';
        freqDiv.innerHTML = html;
    }
    
    renderProgressTracking() {
        const progressDiv = document.getElementById('progressTracking');
        const recent = this.detailedStats.speedProgress.slice(-10);
        
        if (recent.length < 2) {
            progressDiv.innerHTML = '<p>Take more tests to see progress trends.</p>';
            return;
        }
        
        const firstWpm = recent[0].wpm;
        const lastWpm = recent[recent.length - 1].wpm;
        const improvement = lastWpm - firstWpm;
        
        let html = `<div class="progress-summary">`;
        html += `<p><strong>Recent Improvement:</strong> ${improvement > 0 ? '+' : ''}${improvement} WPM</p>`;
        html += `<p><strong>Tests Completed:</strong> ${this.userHistory.length}</p>`;
        html += `<p><strong>Average Accuracy:</strong> ${Math.round(this.userHistory.reduce((sum, test) => sum + test.accuracy, 0) / this.userHistory.length)}%</p>`;
        html += `</div>`;
        
        progressDiv.innerHTML = html;
    }
    
    generateCertificate() {
        const wpm = this.finalWpm.textContent;
        const accuracy = this.finalAccuracy.textContent;
        const date = new Date().toLocaleDateString();
        const testDuration = Math.round(this.currentTest.actualTestDuration);
        const certId = Math.random().toString(36).substr(2, 9).toUpperCase();
        
        const certificateWindow = window.open('', '_blank');
        certificateWindow.document.write(`
            <html>
                <head>
                    <title>Official Advanced Typing Test Certificate</title>
                    <style>
                        body { 
                            font-family: 'Times New Roman', serif; 
                            text-align: center; 
                            padding: 50px; 
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            margin: 0;
                        }
                        .certificate { 
                            border: 8px solid #007bff; 
                            padding: 60px; 
                            margin: 20px auto; 
                            max-width: 700px; 
                            background: white;
                            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                            border-radius: 15px;
                        }
                        h1 { 
                            color: #007bff; 
                            margin-bottom: 30px; 
                            font-size: 2.5rem;
                            text-decoration: underline;
                        }
                        .details { 
                            font-size: 20px; 
                            margin: 25px 0; 
                            line-height: 1.6;
                        }
                        .signature { 
                            margin-top: 50px; 
                            font-style: italic; 
                            color: #666;
                        }
                        .cert-id {
                            position: absolute;
                            top: 10px;
                            right: 10px;
                            font-size: 12px;
                            color: #999;
                        }
                        .features {
                            margin: 20px 0;
                            font-size: 14px;
                            color: #666;
                            text-align: left;
                            max-width: 500px;
                            margin-left: auto;
                            margin-right: auto;
                        }
                    </style>
                </head>
                <body>
                    <div class="certificate">
                        <div class="cert-id">Certificate ID: ${certId}</div>
                        <h1>ADVANCED TYPING PROFICIENCY CERTIFICATE</h1>
                        <p class="details">This certifies that the bearer has successfully completed</p>
                        <p class="details"><strong>A FULL 5-MINUTE ADVANCED TYPING SPEED TEST</strong></p>
                        <p class="details">with the following verified results:</p>
                        <p class="details"><strong>Typing Speed: ${wpm} Words Per Minute</strong></p>
                        <p class="details"><strong>Accuracy Rate: ${accuracy}</strong></p>
                        <p class="details"><strong>Test Duration: ${testDuration} seconds</strong></p>
                        <p class="details">Test Date: ${date}</p>
                        <div class="features">
                            <p><strong>Test Features Completed:</strong></p>
                            <ul>
                                <li>Real-time performance tracking</li>
                                <li>Advanced error analysis</li>
                                <li>Professional timing standards</li>
                                <li>Anti-cheating measures enabled</li>
                            </ul>
                        </div>
                        <p class="signature">Advanced Typing Speed Test Platform<br>Professional Assessment Division</p>
                    </div>
                    <button onclick="window.print()" style="padding: 15px 30px; font-size: 18px; margin: 20px; background: #007bff; color: white; border: none; border-radius: 25px; cursor: pointer;">Print Certificate</button>
                </body>
            </html>
        `);
    }
    
    resetTest() {
        clearInterval(this.currentTest.timerInterval);
        this.currentTest.isRunning = false;
        this.currentTest.startTime = null;
        this.currentTest.endTime = null;
        this.currentTest.currentPosition = 0;
        this.currentTest.correctChars = 0;
        this.currentTest.incorrectChars = 0;
        this.currentTest.totalChars = 0;
        this.currentTest.actualTestDuration = 0;
        this.currentTest.keystrokes = [];
        this.currentTest.errors = {};
        this.currentTest.gameScore = 0;
        
        this.typingInput.value = '';
        this.typingInput.disabled = true;
        this.startBtn.style.display = 'inline-block';
        this.resetBtn.style.display = 'none';
        this.resultsDiv.style.display = 'none';
        this.certificateBtn.style.display = 'none';
        this.advancedOptions.style.display = 'none';
        
        this.wpmDisplay.textContent = '0';
        this.accuracyDisplay.textContent = '100%';
        this.timerDisplay.textContent = this.currentTest.duration;
        this.progressFill.style.width = '0%';
        this.wpmDisplay.style.color = '#667eea';
        
        this.loadInitialText();
    }
}

// Initialize the advanced typing test when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.typingTest = new AdvancedTypingTest();
});