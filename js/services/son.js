// =====================================
// services/son.js
// Rôle : les effets sonores du jeu (balafon, djembé, kora, cauris).
// Exporte : jouerSon, activerAudio, sonActif, basculerSon
// Les sons sont fabriqués par le navigateur (Web Audio) : aucun fichier à
// télécharger, ce qui garde le jeu léger. Ils seront remplacés par des
// enregistrements de vrais instruments après la version 3.0.
// =====================================

const CLE_PREFERENCE = "quizgn.son";
let contexte = null;
let bruit = null;
let actif = lirePreference();

function lirePreference() {
    try {
        return localStorage.getItem(CLE_PREFERENCE) !== "coupe";
    } catch {
        return true;
    }
}

function ecrirePreference() {
    try {
        localStorage.setItem(CLE_PREFERENCE, actif ? "actif" : "coupe");
    } catch {
        // Stockage indisponible : le réglage vaut pour la visite en cours.
    }
}

/** À appeler lors d'un clic : les navigateurs bloquent le son avant le premier geste. */
export function activerAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!contexte) contexte = new Audio();
    if (contexte.state === "suspended") contexte.resume();
}

export function sonActif() {
    return actif;
}

/** Coupe ou rétablit le son ; renvoie le nouvel état. */
export function basculerSon() {
    actif = !actif;
    ecrirePreference();
    if (actif) activerAudio();
    return actif;
}

// ---------- briques sonores

function enveloppe(gain, t, attaque, volume, duree) {
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + attaque);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + attaque + duree);
}

function souffle(t, duree, type, frequence, q, volume) {
    if (!bruit) {
        bruit = contexte.createBuffer(1, contexte.sampleRate * 0.5, contexte.sampleRate);
        const d = bruit.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const source = contexte.createBufferSource();
    source.buffer = bruit;
    const filtre = contexte.createBiquadFilter();
    filtre.type = type;
    filtre.frequency.value = frequence;
    filtre.Q.value = q;
    const gain = contexte.createGain();
    enveloppe(gain, t, 0.002, volume, duree);
    source.connect(filtre).connect(gain).connect(contexte.destination);
    source.start(t);
    source.stop(t + duree + 0.05);
}

function balafon(f, t, volume = 0.35, duree = 0.45) {
    [[1, 1], [3.9, 0.25], [9.2, 0.06]].forEach(([multiple, part]) => {
        const osc = contexte.createOscillator();
        const gain = contexte.createGain();
        osc.frequency.value = f * multiple;
        enveloppe(gain, t, 0.002, volume * part, duree / Math.sqrt(multiple));
        osc.connect(gain).connect(contexte.destination);
        osc.start(t);
        osc.stop(t + duree + 0.1);
    });
    souffle(t, 0.02, "bandpass", f * 2, 2, volume * 0.25);
}

function kora(f, t, volume = 0.22, duree = 1.3) {
    const osc = contexte.createOscillator();
    const filtre = contexte.createBiquadFilter();
    const gain = contexte.createGain();
    osc.type = "triangle";
    osc.frequency.value = f;
    filtre.type = "lowpass";
    filtre.frequency.setValueAtTime(f * 8, t);
    filtre.frequency.exponentialRampToValueAtTime(f * 1.5, t + duree);
    enveloppe(gain, t, 0.003, volume, duree);
    osc.connect(filtre).connect(gain).connect(contexte.destination);
    osc.start(t);
    osc.stop(t + duree + 0.1);
}

function basse(t, volume = 0.7) {
    const osc = contexte.createOscillator();
    const gain = contexte.createGain();
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.25);
    enveloppe(gain, t, 0.003, volume, 0.3);
    osc.connect(gain).connect(contexte.destination);
    osc.start(t);
    osc.stop(t + 0.4);
}

function ton(t, volume = 0.35) {
    const osc = contexte.createOscillator();
    const gain = contexte.createGain();
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.12);
    enveloppe(gain, t, 0.002, volume, 0.15);
    osc.connect(gain).connect(contexte.destination);
    osc.start(t);
    osc.stop(t + 0.25);
    souffle(t, 0.04, "bandpass", 700, 1.5, volume * 0.5);
}

function claque(t, volume = 0.4) {
    souffle(t, 0.07, "bandpass", 2200, 1.2, volume);
    souffle(t, 0.03, "highpass", 5000, 0.7, volume * 0.5);
}

function cauri(t, volume = 0.25) {
    souffle(t, 0.025, "bandpass", 4500 + Math.random() * 2500, 6, volume);
}

const GAMME = [392, 440, 523.25, 587.33, 659.25, 784, 880, 1046.5];

const SONS = {
    choix: (t) => souffle(t, 0.04, "bandpass", 1200, 3, 0.4),
    bonne: (t) => {
        balafon(GAMME[2], t);
        balafon(GAMME[4], t + 0.09);
        balafon(GAMME[5], t + 0.18, 0.4, 0.7);
    },
    mauvaise: (t) => {
        balafon(GAMME[1], t, 0.3, 0.5);
        balafon(GAMME[0] / 1.5, t + 0.16, 0.3, 0.7);
        basse(t + 0.16, 0.4);
    },
    cauriPerdu: (t) => {
        cauri(t, 0.3);
        cauri(t + 0.07, 0.2);
        balafon(196, t + 0.12, 0.3, 0.6);
    },
    niveau: (t) => {
        [[basse, 0], [ton, 0.18], [ton, 0.27], [claque, 0.45], [claque, 0.54], [basse, 0.72]]
            .forEach(([frappe, decalage]) => frappe(t + decalage));
        [2, 3, 4, 5, 4, 5, 7].forEach((n, i) =>
            balafon(GAMME[n], t + 0.95 + i * 0.11, 0.3, i === 6 ? 0.9 : 0.4));
    },
    victoire: (t) => {
        const motif = "b.ts.ttsb.ts.tts";
        for (let tour = 0; tour < 2; tour++) {
            [...motif].forEach((k, i) => {
                const x = t + (tour * 16 + i) * 0.15;
                if (k === "b") basse(x);
                if (k === "t") ton(x);
                if (k === "s") claque(x);
            });
        }
        [4, 5, 6, 5, 4, 2, 4, 5, 7].forEach((n, i) => balafon(GAMME[n], t + 0.6 + i * 0.3, 0.28, 0.5));
        kora(GAMME[0] / 2, t + 3.3, 0.25, 1.6);
    },
    defaite: (t) => {
        [5, 4, 2, 1, 0].forEach((n, i) => kora(GAMME[n] / 2, t + i * 0.32, 0.24, 1.4));
        basse(t + 1.5, 0.3);
    }
};

/**
 * Joue un effet sonore, si le son est actif.
 * @param {"choix"|"bonne"|"mauvaise"|"cauriPerdu"|"niveau"|"victoire"|"defaite"} nom
 * @param {number} [delai] secondes avant de jouer
 */
export function jouerSon(nom, delai = 0) {
    if (!actif || !contexte || !SONS[nom]) return;
    try {
        SONS[nom](contexte.currentTime + 0.03 + delai);
    } catch {
        // Un son raté ne doit jamais bloquer le jeu.
    }
}
