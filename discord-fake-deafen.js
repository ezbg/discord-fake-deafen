(() => {
    if (window.__fd_cleanup_v4) window.__fd_cleanup_v4();

    // ==== 1. RECHERCHE DES MODULES ====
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
    const socketModule = findByProps('getSocket');
    const selectedStore = findByProps('getVoiceChannelId');
    const channelStore = findByProps('getChannel');

    const socket = socketModule?.getSocket();
    if (!voice || !socket) return console.error("[FakeDeafen] Modules introuvables.");

    // Sauvegarde de la vraie fonction d'envoi WebSocket
    if (!socket.__originalSend) socket.__originalSend = socket.send;
    const originalSend = socket.__originalSend;

    let fake = false;

    // ==== 2. INTERCEPTION RÉSEAU UNIQUEMENT ====
    // On laisse voice.isSelfDeaf intact pour que ton son et tes boutons (aria-checked) restent réels
    socket.send = function(op, data) {
        // Opcode 4 = VOICE_STATE_UPDATE (envoyé quand tu mutes, deafen, ou changes de salon)
        if (fake && op === 4 && data && typeof data === 'object') {
            data = {
                ...data,
                self_deaf: true,
                // Discord force souvent self_mute à true quand self_deaf est actif
                self_mute: true 
            };
        }
        return originalSend.call(this, op, data);
    };

    // Fonction pour forcer l'envoi immédiat de l'état au serveur sans toucher au client local
    const pushVoiceState = () => {
        try {
            const channelId = selectedStore?.getVoiceChannelId();
            if (!channelId) return;
            const channel = channelStore?.getChannel(channelId);

            // On lit ton VRAI état local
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
    panel.id = 'fd-panel-v4';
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
    
    btn.onclick = () => {
        fake = !fake;
        btn.textContent = fake ? '✅ Fake Deafen : ON' : '🎧 Fake Deafen : OFF';
        btn.style.background = fake ? '#3BA55D' : '#ED4245';
        pushVoiceState();
    };
    panel.appendChild(btn);

    const kill = document.createElement('button');
    kill.textContent = '🛑 Désinstaller';
    Object.assign(kill.style, {
        background: '#4E5058', color: 'white', padding: '8px', borderRadius: '6px',
        border: 'none', cursor: 'pointer', fontWeight: 'bold'
    });
    kill.onclick = () => window.__fd_cleanup_v4();
    panel.appendChild(kill);

    document.body.appendChild(panel);

    // ==== 4. NETTOYAGE ====
    window.__fd_cleanup_v4 = () => {
        fake = false;
        pushVoiceState(); // Restaure ton vrai statut auprès des autres
        socket.send = originalSend;
        delete socket.__originalSend;
        document.getElementById('fd-panel-v4')?.remove();
        window.__fd_cleanup_v4 = null;
        console.log("[FakeDeafen] Désinstallé.");
    };

    console.log("[FakeDeafen] Prêt.");
})();
