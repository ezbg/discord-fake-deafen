(() => {
    if (window.__fd_cleanup_v5) window.__fd_cleanup_v5();

    // ==== 1. RECHERCHE DES MODULES ====
    if (typeof webpackChunkdiscord_app === 'undefined') {
        return console.error("[FakeDeafen] À lancer dans la console du client Discord (ou discord.com), pas ailleurs.");
    }
    let _mods = webpackChunkdiscord_app.push([[Symbol()], {}, (r) => r.c]);
    webpackChunkdiscord_app.pop();
    
    let findByProps = (...props) => {
        for (let m of Object.values(_mods)) {
            try {
                if (!m.exports || m.exports === window) continue;
                if (props.every((x) => m.exports?.[x])) return m.exports;
                for (let ex in m.exports) {
                    if (props.every((x) => m.exports?.[ex]?.[x]) && m.exports[ex][Symbol.toStringTag] !== 'IntlMessagesProxy') {
                        return m.exports[ex];
                    }
                }
            } catch {}
        }
    };

    const voice = findByProps('isSelfDeaf', 'isSelfMute');
    const audioActions = findByProps('toggleSelfMute', 'toggleSelfDeaf');
    const socketModule = findByProps('getSocket');
    const selectedStore = findByProps('getVoiceChannelId');
    const channelStore = findByProps('getChannel');

    const socket = socketModule?.getSocket();
    if (!voice || !socket || !audioActions) return console.error("[FakeDeafen] Modules introuvables.");

    if (!socket.__originalSend) socket.__originalSend = socket.send;
    const originalSend = socket.__originalSend;

    let fake = false;
    let wasMutedBeforeFake = false;

    // ==== 2. INTERCEPTION RÉSEAU ====
    socket.send = function(op, data) {
        if (fake && op === 4 && data && typeof data === 'object') {
            data = {
                ...data,
                self_deaf: true,
                self_mute: true
            };
        }
        return originalSend.call(this, op, data);
    };

    const pushVoiceState = () => {
        try {
            const channelId = selectedStore?.getVoiceChannelId();
            if (!channelId) return;
            const channel = channelStore?.getChannel(channelId);

            const realMute = voice.isSelfMute() ?? false;
            const realDeaf = voice.isSelfDeaf() ?? false;

            originalSend.call(socket, 4, {
                guild_id: channel?.guild_id ?? null,
                channel_id: channelId,
                self_mute: fake ? true : realMute,
                self_deaf: fake ? true : realDeaf,
                self_video: false,
                flags: 0
            });
        } catch (e) {
            console.error("[FakeDeafen] Erreur d'envoi :", e);
        }
    };

    // ==== 3. PANNEAU FLOTTANT ====
    const panel = document.createElement('div');
    panel.id = 'fd-panel-v5';
    Object.assign(panel.style, {
        position: 'fixed', bottom: '20px', right: '20px', zIndex: '99999',
        display: 'flex', flexDirection: 'column', gap: '8px',
        padding: '12px', background: '#2b2d31', borderRadius: '12px',
        border: '1px solid #1e1f22', boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        fontFamily: 'sans-serif', width: '220px', color: 'white'
    });

    const btn = document.createElement('button');
    btn.textContent = '🎧 Fake Deafen : OFF';
    Object.assign(btn.style, {
        background: '#ED4245', color: 'white', padding: '10px', borderRadius: '6px',
        border: 'none', cursor: 'pointer', fontWeight: 'bold'
    });
    
    const toggle = () => {
        fake = !fake;
        btn.textContent = fake ? '✅ Fake Deafen : ON' : '🎧 Fake Deafen : OFF';
        btn.style.background = fake ? '#3BA55D' : '#ED4245';

        if (fake) {
            // On sauvegarde l'état du micro et on le coupe réellement pour éviter le cercle vert
            wasMutedBeforeFake = voice.isSelfMute();
            if (!wasMutedBeforeFake) {
                audioActions.toggleSelfMute();
            }
        } else {
            // On rétablit le micro s'il n'était pas muté avant
            if (!wasMutedBeforeFake && voice.isSelfMute()) {
                audioActions.toggleSelfMute();
            }
        }

        pushVoiceState();
    };
    btn.onclick = toggle;
    btn.title = 'Raccourci : Ctrl + Maj + D';
    panel.appendChild(btn);

    const status = document.createElement('div');
    Object.assign(status.style, { fontSize: '11px', color: '#b5bac1', textAlign: 'center' });
    const refreshStatus = () => {
        const inVoice = !!selectedStore?.getVoiceChannelId();
        status.textContent = inVoice ? 'En vocal' : 'Pas en vocal (s\'appliquera en rejoignant)';
    };
    refreshStatus();
    const statusTimer = setInterval(refreshStatus, 2000);
    panel.appendChild(status);

    const onKey = (e) => {
        if (e.ctrlKey && e.shiftKey && !e.altKey && e.code === 'KeyD') {
            e.preventDefault();
            toggle();
        }
    };
    window.addEventListener('keydown', onKey, true);

    // Panneau déplaçable (glisser depuis le fond du panneau)
    let drag = null;
    panel.addEventListener('mousedown', (e) => {
        if (e.target !== panel && e.target !== status) return;
        const r = panel.getBoundingClientRect();
        drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
        e.preventDefault();
    });
    const onMove = (e) => {
        if (!drag) return;
        Object.assign(panel.style, {
            left: `${Math.max(0, e.clientX - drag.dx)}px`,
            top: `${Math.max(0, e.clientY - drag.dy)}px`,
            right: 'auto', bottom: 'auto'
        });
    };
    const onUp = () => { drag = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    panel.style.cursor = 'move';

    const kill = document.createElement('button');
    kill.textContent = '🛑 Désinstaller';
    Object.assign(kill.style, {
        background: '#4E5058', color: 'white', padding: '8px', borderRadius: '6px',
        border: 'none', cursor: 'pointer', fontWeight: 'bold'
    });
    kill.onclick = () => window.__fd_cleanup_v5();
    panel.appendChild(kill);

    document.body.appendChild(panel);

    // ==== 4. NETTOYAGE ====
    window.__fd_cleanup_v5 = () => {
        if (fake && !wasMutedBeforeFake && voice.isSelfMute()) {
            audioActions.toggleSelfMute();
        }
        fake = false;
        pushVoiceState();
        socket.send = originalSend;
        clearInterval(statusTimer);
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        delete socket.__originalSend;
        document.getElementById('fd-panel-v5')?.remove();
        window.__fd_cleanup_v5 = null;
        console.log("[FakeDeafen] Désinstallé.");
    };

    console.log("[FakeDeafen] Prêt. Raccourci : Ctrl + Maj + D.");
})();