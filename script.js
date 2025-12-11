let game = {
    players: ['', ''],
    gold: [150, 150],
    initialGold: [150, 150],
    savedKey: [0, 0],
    chestsOpened: [[false, false, false], [false, false, false]],
    usedSavedKey: [false, false],
    gemsCount: [[0, 0, 0], [0, 0, 0]],
    currentRound: 0
};

function rollDice() { return Math.floor(Math.random() * 6) + 1; }

function showScreen(id) {
    document.querySelectorAll('#mainMenu, .game-screen').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
}

function backToMenu() { showScreen('mainMenu'); }
function startGame() { showScreen('nameInput'); }

function showStats() {
    const stats = JSON.parse(localStorage.getItem('rollReturnStats') || '{"name":"","score":0}');
    document.getElementById('statsContent').innerHTML = stats.score > 0 
        ? `<h3>🏆 Mejor Jugador</h3><p style="font-size:1.5em; margin:20px 0;"><strong>${stats.name}</strong><br>${stats.score} PDV</p>`
        : '<p>Aún no hay partidas jugadas.</p>';
    showScreen('statsScreen');
}

function showCredits() { showScreen('creditsScreen'); }

function displayStatus() {
    return `<div class="player-status">
        ${game.players.map((p, i) => `
            <div class="player-card">
                <div class="player-name">${p}</div>
                <div class="player-gold">💰 ${game.gold[i]} monedas</div>
                ${game.savedKey[i] > 0 ? `<div>🔑 ${['Madera', 'Piedra', 'Metal'][game.savedKey[i] - 1]}</div>` : ''}
            </div>
        `).join('')}
    </div>`;
}

function startPhaseInitial() {
    const p1 = document.getElementById('player1Name').value.trim();
    const p2 = document.getElementById('player2Name').value.trim();
    if (!p1 || !p2) return alert('Ingrese ambos nombres');
    game.players = [p1, p2];
    showScreen('gameScreen');
    comp1();
}

function comp1() {
    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">⚔️ Competencia #1</h2>
        <div class="message info">Cada jugador lanza un dado. Mayor valor gana 50 monedas.</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="execComp1()">Lanzar</button></div>
    `;
}

function execComp1() {
    const d = [rollDice(), rollDice()];
    let msg = '';
    if (d[0] > d[1]) { game.gold[0] += 50; game.initialGold[0] += 50; msg = `${game.players[0]} gana 50!`; }
    else if (d[1] > d[0]) { game.gold[1] += 50; game.initialGold[1] += 50; msg = `${game.players[1]} gana 50!`; }
    else { game.gold[0] += 25; game.gold[1] += 25; game.initialGold[0] += 25; game.initialGold[1] += 25; msg = 'Empate! 25 cada uno'; }
    
    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">⚔️ Competencia #1</h2>
        <div class="dice-container">
            <div><p>${game.players[0]}</p><div class="dice">${d[0]}</div></div>
            <div><p>${game.players[1]}</p><div class="dice">${d[1]}</div></div>
        </div>
        <div class="message success">${msg}</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="comp2()">Continuar</button></div>
    `;
}

function comp2() {
    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">⚔️ Competencia #2</h2>
        <div class="message info">3 dados sin repetir gana 50 monedas.</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="execComp2()">Lanzar</button></div>
    `;
}

function execComp2() {
    const d1 = [rollDice(), rollDice(), rollDice()];
    const d2 = [rollDice(), rollDice(), rollDice()];
    const check = d => d[0] !== d[1] && d[0] !== d[2] && d[1] !== d[2];
    const ok1 = check(d1), ok2 = check(d2);
    
    let msg = '';
    if (ok1 && ok2) { game.gold[0] += 25; game.gold[1] += 25; game.initialGold[0] += 25; game.initialGold[1] += 25; msg = 'Empate! 25 cada uno'; }
    else if (ok1) { game.gold[0] += 50; game.initialGold[0] += 50; msg = `${game.players[0]} gana 50!`; }
    else if (ok2) { game.gold[1] += 50; game.initialGold[1] += 50; msg = `${game.players[1]} gana 50!`; }
    else msg = 'Nadie gana';

    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">⚔️ Competencia #2</h2>
        <div><p>${game.players[0]}</p>
        <div class="dice-container">${d1.map(v => `<div class="dice">${v}</div>`).join('')}</div>
        <p>${ok1 ? '✓ Sin repetidos' : '✗ Tiene repetidos'}</p></div>
        <div><p>${game.players[1]}</p>
        <div class="dice-container">${d2.map(v => `<div class="dice">${v}</div>`).join('')}</div>
        <p>${ok2 ? '✓ Sin repetidos' : '✗ Tiene repetidos'}</p></div>
        <div class="message success">${msg}</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="comp3()">Continuar</button></div>
    `;
}

function comp3() {
    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">⚔️ Competencia #3</h2>
        <div class="message info">Escalera gana 50 monedas<br>
        Válidas: 1,2,3 | 4,5,6 | 2,4,6 | 1,3,5</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="execComp3()">Lanzar</button></div>
    `;
}

function checkStairs(d) {
    const m = [false, false, false, false, false, false];
    d.forEach(v => m[v - 1] = true);
    if (m[0] && m[1] && m[2]) return 'Baja (1,2,3)';
    if (m[3] && m[4] && m[5]) return 'Alta (4,5,6)';
    if (m[1] && m[3] && m[5]) return 'Par (2,4,6)';
    if (m[0] && m[2] && m[4]) return 'Impar (1,3,5)';
    return null;
}

function execComp3() {
    const d1 = [rollDice(), rollDice(), rollDice()];
    const d2 = [rollDice(), rollDice(), rollDice()];
    const s1 = checkStairs(d1), s2 = checkStairs(d2);
    
    let msg = '';
    if (s1 && s2) { game.gold[0] += 25; game.gold[1] += 25; game.initialGold[0] += 25; game.initialGold[1] += 25; msg = 'Empate! 25 cada uno'; }
    else if (s1) { game.gold[0] += 50; game.initialGold[0] += 50; msg = `${game.players[0]} gana 50!`; }
    else if (s2) { game.gold[1] += 50; game.initialGold[1] += 50; msg = `${game.players[1]} gana 50!`; }
    else msg = 'Nadie gana';

    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">⚔️ Competencia #3</h2>
        <div><p>${game.players[0]}</p>
        <div class="dice-container">${d1.map(v => `<div class="dice">${v}</div>`).join('')}</div>
        <p>${s1 ? '✓ ' + s1 : '✗ Sin escalera'}</p></div>
        <div><p>${game.players[1]}</p>
        <div class="dice-container">${d2.map(v => `<div class="dice">${v}</div>`).join('')}</div>
        <p>${s2 ? '✓ ' + s2 : '✗ Sin escalera'}</p></div>
        <div class="message success">${msg}</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="startTreasure()">A Tesoros!</button></div>
    `;
}

function startTreasure() {
    game.currentRound = 1;
    treasureRound(0);
}

function treasureRound(pIdx) {
    const names = ['', 'Madera 🪵', 'Piedra 🪨', 'Metal ⚙️'];
    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">🏴‍☠️ Tesoros - Ronda ${game.currentRound}</h2>
        <div class="message info">Cofre de ${names[game.currentRound]}<br>Turno: ${game.players[pIdx]}</div>
        ${displayStatus()}
        <div style="text-align:center;"><button class="btn-primary" onclick="rollTreasure(${pIdx})">Lanzar 5 Dados</button></div>
    `;
}

function rollTreasure(pIdx) {
    const d = [rollDice(), rollDice(), rollDice(), rollDice(), rollDice()];
    const k = {1: 0, 2: 0, 3: 0}, g = {4: 0, 5: 0, 6: 0};
    d.forEach(v => { if (v <= 3) k[v]++; else g[v]++; });

    const hasKey = game.savedKey[pIdx] === game.currentRound || k[game.currentRound] > 0;
    
    if (hasKey) {
        if (game.savedKey[pIdx] === game.currentRound) {
            game.savedKey[pIdx] = 0;
            game.usedSavedKey[pIdx] = true;
        } else {
            k[game.currentRound]--;
        }
        game.chestsOpened[pIdx][game.currentRound - 1] = true;
        const earn = g[4] * 40 + g[5] * 50 + g[6] * 60 + k[1] * 10 + k[2] * 20 + k[3] * 30;
        game.gold[pIdx] += earn;
        if (g[4] > 0) game.gemsCount[pIdx][0] = 1;
        if (g[5] > 0) game.gemsCount[pIdx][1] = 1;
        if (g[6] > 0) game.gemsCount[pIdx][2] = 1;

        let html = `<h2 class="phase-title">🏴‍☠️ Tesoros - Ronda ${game.currentRound}</h2>
            <p style="text-align:center;">${game.players[pIdx]}</p>
            <div class="dice-container">${d.map(v => `<div class="dice">${v}</div>`).join('')}</div>
            <div class="message success">¡Cofre abierto! +${earn} monedas
            <br>Gemas: ${g[4]}🟢 ${g[5]}🔴 ${g[6]}💎
            <br>Llaves vendidas: ${k[1]+k[2]+k[3]}</div>
            ${displayStatus()}`;
        
        if (pIdx === 0 && game.currentRound <= 3) html += `<div style="text-align:center;"><button class="btn-primary" onclick="treasureRound(1)">Turno J2</button></div>`;
        else if (pIdx === 1 && game.currentRound < 3) {
            game.currentRound++;
            html += `<div style="text-align:center;"><button class="btn-primary" onclick="treasureRound(0)">Ronda ${game.currentRound}</button></div>`;
        } else html += `<div style="text-align:center;"><button class="btn-primary" onclick="finalPhase()">Resultados Finales</button></div>`;
        
        document.getElementById('gameContent').innerHTML = html;
    } else {
        document.getElementById('gameContent').innerHTML = `
            <h2 class="phase-title">🏴‍☠️ Tesoros - Ronda ${game.currentRound}</h2>
            <p style="text-align:center;">${game.players[pIdx]}</p>
            <div class="dice-container">${d.map(v => `<div class="dice">${v}</div>`).join('')}</div>
            <div class="message info">No puede abrir el cofre<br>
            Llaves: ${k[1]}🪵 ${k[2]}🪨 ${k[3]}⚙️</div>
            <div style="text-align:center;">
                <button class="btn-primary" onclick="sellKeys(${pIdx}, ${k[1] * 10 + k[2] * 20 + k[3] * 30})">Vender Todo</button>
                ${k[1] > 0 ? `<button class="btn-primary" onclick="saveKey(${pIdx}, 1)">Guardar Madera</button>` : ''}
                ${k[2] > 0 ? `<button class="btn-primary" onclick="saveKey(${pIdx}, 2)">Guardar Piedra</button>` : ''}
                ${k[3] > 0 ? `<button class="btn-primary" onclick="saveKey(${pIdx}, 3)">Guardar Metal</button>` : ''}
            </div>
        `;
    }
}

function sellKeys(pIdx, amount) {
    game.gold[pIdx] += amount;
    nextTurn(pIdx);
}

function saveKey(pIdx, type) {
    game.savedKey[pIdx] = type;
    nextTurn(pIdx);
}

function nextTurn(pIdx) {
    if (pIdx === 0) treasureRound(1);
    else if (game.currentRound < 3) {
        game.currentRound++;
        treasureRound(0);
    } else finalPhase();
}

function finalPhase() {
    const scores = [0, 0];
    
    // Más oro inicial
    if (game.initialGold[0] > game.initialGold[1]) scores[0] += 100;
    else if (game.initialGold[1] > game.initialGold[0]) scores[1] += 100;
    else { scores[0] += 100; scores[1] += 100; }

    // Paquetes y sueltas
    game.players.forEach((_, i) => {
        const packs = Math.floor(game.gold[i] / 30);
        const loose = game.gold[i] % 30;
        scores[i] += packs * 50 + loose;
    });

    // Bonos
    game.players.forEach((_, i) => {
        if (game.chestsOpened[i].every(c => c)) scores[i] += 200;
        if (game.gemsCount[i].every(g => g > 0)) scores[i] += 200;
        if (game.usedSavedKey[i]) scores[i] += 300;
    });

    const winner = scores[0] > scores[1] ? 0 : scores[1] > scores[0] ? 1 : -1;
    if (winner >= 0) {
        const stats = JSON.parse(localStorage.getItem('rollReturnStats') || '{"name":"","score":0}');
        if (scores[winner] > stats.score) {
            localStorage.setItem('rollReturnStats', JSON.stringify({name: game.players[winner], score: scores[winner]}));
        }
    }

    document.getElementById('gameContent').innerHTML = `
        <h2 class="phase-title">🏆 RESULTADOS FINALES</h2>
        ${game.players.map((p, i) => `
            <div class="score-item">
                <h3>${p}: ${scores[i]} PDV</h3>
                <div>Oro: ${game.gold[i]} | Paquetes: ${Math.floor(game.gold[i]/30)}×50 | Sueltas: ${game.gold[i]%30}×1</div>
                <div>Cofres: ${game.chestsOpened[i].filter(c => c).length}/3 | Gemas: ${game.gemsCount[i].reduce((a,b)=>a+b,0)}/3 | Llave usada: ${game.usedSavedKey[i] ? 'Sí' : 'No'}</div>
            </div>
        `).join('')}
        <div class="winner-announcement">
            ${winner >= 0 ? `🎉 GANADOR: ${game.players[winner]} 🎉` : '🤝 EMPATE 🤝'}
        </div>
        <div style="text-align:center;"><button class="btn-primary" onclick="backToMenu()">Menú Principal</button></div>
    `;
}

loadStats = () => {};
