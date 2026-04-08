(function () {
    'use strict';

    // ==========================================
    // STATE & STORAGE
    // ==========================================
    var STORAGE_KEY = 'aquaquest_v3';
    var state = {
        materiDone: false, game1Done: false, game2Done: false, quizDone: false, kalkulatorDone: false,
        quizScore: 0, leakScore: 0, cbScore: 0, userXP: 0, userName: '',
        kalkulatorInputs: null, kalkulatorLastTotal: 0, kalkulatorHasAnalysis: false
    };

    function loadState() {
        try {
            var s = localStorage.getItem(STORAGE_KEY);
            if (s) { var p = JSON.parse(s); for (var k in p) { if (state.hasOwnProperty(k)) state[k] = p[k]; } }
        } catch (e) {}
    }
    function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

    function addXP(amount) {
        state.userXP += amount;
        saveState();
        updateXPBar();
        showToast('+' + amount + ' XP!', 'success');
    }

    function updateXPBar() {
        var xpVal = document.getElementById('xp-value');
        var xpFill = document.getElementById('xp-fill');
        var xpLevel = document.getElementById('xp-level');
        if (xpVal) xpVal.textContent = state.userXP + ' XP';
        var level = Math.floor(state.userXP / 50) + 1;
        if (xpLevel) xpLevel.textContent = 'Lv ' + level;
        var pctInLevel = ((state.userXP % 50) / 50) * 100;
        if (xpFill) xpFill.style.width = pctInLevel + '%';
    }

    function getProgressPercent() {
        var total = 0;
        if (state.materiDone) total += 20;
        if (state.game1Done) total += 20;
        if (state.game2Done) total += 20;
        if (state.quizDone) total += 20;
        if (state.kalkulatorDone) total += 20;
        return total;
    }

    function updateProgressBar() {
        var pct = getProgressPercent();
        var fill = document.getElementById('progress-fill');
        var text = document.getElementById('progress-percent');
        var certShortcut = document.getElementById('btn-cert-shortcut');
        if (fill) fill.style.width = pct + '%';
        if (text) text.textContent = pct + '%';
        if (certShortcut) certShortcut.style.display = state.quizDone ? 'inline-flex' : 'none';
    }

    loadState();

    // ==========================================
    // SCREEN ROUTING
    // ==========================================
    var allScreens = document.querySelectorAll('.screen');

    function showScreen(id) {
        for (var i = 0; i < allScreens.length; i++) allScreens[i].classList.remove('active');
        var t = document.getElementById(id);
        if (t) { t.classList.add('active'); window.scrollTo(0, 0); }
        if (id === 'screen-dashboard') updateProgressBar();
    }

    // ==========================================
    // FEEDBACK TOAST
    // ==========================================
    var toast = document.getElementById('feedback-toast');
    var toastText = document.getElementById('feedback-text');
    var toastTimer = null;

    function showToast(msg, type) {
        if (!toast || !toastText) return;
        toastText.textContent = msg;
        toast.className = 'feedback-toast show';
        if (type) toast.classList.add(type);
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }

    var funFactPopup = document.getElementById('funfact-popup');
    var funFactText = document.getElementById('funfact-text');
    var funFactClose = document.getElementById('funfact-close');

    function showFunFact(text) {
        if (!funFactPopup || !funFactText || !text) return;
        funFactText.textContent = text;
        funFactPopup.classList.add('show');
    }

    function hideFunFact() {
        if (funFactPopup) funFactPopup.classList.remove('show');
    }

    if (funFactClose) funFactClose.addEventListener('click', hideFunFact);
    if (funFactPopup) {
        funFactPopup.addEventListener('click', function (e) {
            if (e.target === funFactPopup) hideFunFact();
        });
    }

    // ==========================================
    // PARALLAX on Dashboard
    // ==========================================
    var dashWrap = document.getElementById('dashboard-wrapper');
    if (dashWrap) {
        var dashScreen = document.getElementById('screen-dashboard');
        var sky = document.getElementById('plx-sky');
        var clouds = document.getElementById('plx-clouds');
        var mountains = document.getElementById('plx-ground');
        var targetX = 0;
        var targetY = 0;
        var currentX = 0;
        var currentY = 0;
        var lastPointerAt = 0;

        function clamp(num, min, max) {
            return Math.max(min, Math.min(max, num));
        }

        function lerp(start, end, amount) {
            return start + (end - start) * amount;
        }

        function setPointerTarget(clientX, clientY) {
            var rect = dashWrap.getBoundingClientRect();
            var rawX = ((clientX - rect.left) / rect.width - 0.5) * 2;
            var rawY = ((clientY - rect.top) / rect.height - 0.5) * 2;
            targetX = clamp(rawX, -1, 1);
            targetY = clamp(rawY, -1, 1);
            lastPointerAt = Date.now();
        }

        function applyLayerTransform(el, x, y, scale) {
            if (!el) return;
            el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + scale + ')';
        }

        dashWrap.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            setPointerTarget(e.clientX, e.clientY);
        });

        dashWrap.addEventListener('pointerleave', function () {
            targetX = 0;
            targetY = 0;
        });

        dashWrap.addEventListener('mouseleave', function () {
            targetX = 0;
            targetY = 0;
        });

        function animateDashboardMotion(now) {
            var time = now * 0.001;
            var dashboardVisible = dashScreen && dashScreen.classList.contains('active');
            var pointerAge = Date.now() - lastPointerAt;
            var pointerBlend = pointerAge < 2200 ? (1 - (pointerAge / 2200)) : 0;
            var idleX = Math.sin(time * 0.38) * 0.26 + Math.sin(time * 0.15) * 0.12;
            var idleY = Math.cos(time * 0.31) * 0.22 + Math.sin(time * 0.12) * 0.08;
            var desiredX = dashboardVisible ? (targetX * pointerBlend + idleX * (1 - pointerBlend * 0.7)) : 0;
            var desiredY = dashboardVisible ? (targetY * pointerBlend + idleY * (1 - pointerBlend * 0.68)) : 0;
            var smoothness = dashboardVisible ? 0.052 : 0.12;

            currentX = lerp(currentX, desiredX, smoothness);
            currentY = lerp(currentY, desiredY, smoothness);

            if (dashboardVisible || Math.abs(currentX) > 0.004 || Math.abs(currentY) > 0.004) {
                applyLayerTransform(sky, -currentX * 10 + Math.sin(time * 0.42) * 4, -currentY * 7 + Math.cos(time * 0.33) * 3, 1.03);
                applyLayerTransform(clouds, -currentX * 22 + Math.sin(time * 0.28) * 14, -currentY * 10 + Math.cos(time * 0.25) * 6, 1.045);
                applyLayerTransform(mountains, -currentX * 12 + Math.cos(time * 0.22) * 4, -currentY * 8 + Math.sin(time * 0.18) * 3, 1.02);
            } else {
                if (sky) sky.style.transform = '';
                if (clouds) clouds.style.transform = '';
                if (mountains) mountains.style.transform = '';
            }

            window.requestAnimationFrame(animateDashboardMotion);
        }

        window.requestAnimationFrame(animateDashboardMotion);
    }

    // ==========================================
    // DASHBOARD NAVIGATION
    // ==========================================
    document.getElementById('btn-belajar').addEventListener('click', function () {
        showScreen('screen-materi');
        if (!state.materiDone) { state.materiDone = true; saveState(); addXP(10); }
    });

    document.getElementById('btn-kurikulum').addEventListener('click', function () {
        showScreen('screen-kurikulum');
    });

    document.getElementById('btn-kalkulator').addEventListener('click', function () {
        showScreen('screen-kalkulator');
    });
    var certShortcutBtn = document.getElementById('btn-cert-shortcut');
    if (certShortcutBtn) {
        certShortcutBtn.addEventListener('click', function () {
            populateCert();
            showScreen('screen-cert');
        });
    }

    var gameMenuModal = document.getElementById('game-menu-modal');
    document.getElementById('btn-game-menu').addEventListener('click', function () { gameMenuModal.classList.add('show'); });
    document.getElementById('game-menu-close').addEventListener('click', function () { gameMenuModal.classList.remove('show'); });
    if (gameMenuModal) {
        gameMenuModal.addEventListener('click', function (e) {
            if (e.target === gameMenuModal) gameMenuModal.classList.remove('show');
        });
    }
    document.getElementById('btn-game1-go').addEventListener('click', function () { gameMenuModal.classList.remove('show'); resetCloudBuilder(); showScreen('screen-game1'); });
    document.getElementById('btn-game2-go').addEventListener('click', function () { gameMenuModal.classList.remove('show'); showScreen('screen-game2'); resetLeakGame(); });
    document.getElementById('btn-quiz-go').addEventListener('click', function () { showScreen('screen-quiz'); resetQuiz(); });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        hideFunFact();
        if (gameMenuModal) gameMenuModal.classList.remove('show');
    });

    // Back buttons
    ['back-materi', 'back-kalkulator', 'back-kurikulum', 'back-game1', 'back-game2', 'back-quiz', 'back-cert'].forEach(function (id) {
        var btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', function () { showScreen('screen-dashboard'); });
    });

    // ==========================================
    // MATERI TABS
    // ==========================================
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var target = btn.getAttribute('data-tab');
            document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
            document.querySelectorAll('.tab-content').forEach(function (c) { c.classList.remove('active'); });
            btn.classList.add('active');
            var el = document.getElementById(target);
            if (el) el.classList.add('active');
        });
    });

    document.querySelectorAll('.kur-tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var target = btn.getAttribute('data-target');
            document.querySelectorAll('.kur-tab-btn').forEach(function (tabBtn) {
                tabBtn.classList.remove('active');
                tabBtn.setAttribute('aria-selected', 'false');
            });
            document.querySelectorAll('.kur-panel').forEach(function (panel) {
                panel.classList.remove('active');
                panel.hidden = true;
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            var activePanel = document.getElementById(target);
            if (activePanel) {
                activePanel.hidden = false;
                activePanel.classList.add('active');
            }
        });
    });

    var cycleButtons = document.querySelectorAll('.cycle-btn');
    var cycleDesc = document.getElementById('cycle-desc');
    var cycleStepsSeen = {};
    var cycleFactShown = false;
    var cycleStepMeta = {
        'cyc-btn-1': {
            targets: ['cyc-evap'],
            desc: 'Evaporasi terjadi saat panas matahari mengubah air di laut, sungai, atau danau menjadi uap air yang naik ke atmosfer.'
        },
        'cyc-btn-2': {
            targets: ['cyc-trans'],
            desc: 'Transpirasi adalah pelepasan uap air dari tumbuhan melalui daun, sehingga tumbuhan juga ikut memasok uap air ke udara.'
        },
        'cyc-btn-3': {
            targets: ['cyc-cloud'],
            desc: 'Kondensasi terjadi ketika uap air mendingin dan berubah menjadi titik-titik air kecil yang berkumpul membentuk awan.'
        },
        'cyc-btn-4': {
            targets: ['cyc-cloud', 'cyc-rain'],
            desc: 'Presipitasi adalah saat butiran air di awan menjadi berat lalu jatuh ke bumi sebagai hujan.'
        },
        'cyc-btn-5': {
            targets: ['cyc-infil'],
            desc: 'Infiltrasi terjadi ketika air hujan meresap masuk ke dalam tanah dan membantu mengisi cadangan air tanah.'
        }
    };

    cycleButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            activateCycleStep(btn.id);
        });
    });

    function activateCycleStep(stepId) {
        var step = cycleStepMeta[stepId];
        if (!step) return;

        document.querySelectorAll('.cyc-anim').forEach(function (animEl) {
            animSVG(animEl.id, 0, 250);
        });
        cycleButtons.forEach(function (btn) { btn.classList.remove('active-step'); });

        step.targets.forEach(function (targetId) {
            animSVG(targetId, 1, 500);
        });

        var activeBtn = document.getElementById(stepId);
        if (activeBtn) activeBtn.classList.add('active-step');
        if (cycleDesc) cycleDesc.textContent = step.desc;

        cycleStepsSeen[stepId] = true;
        if (!cycleFactShown && Object.keys(cycleStepsSeen).length === cycleButtons.length) {
            cycleFactShown = true;
            showFunFact('Siklus air terus berputar tanpa henti, jadi air yang kita gunakan hari ini bisa saja pernah menjadi hujan ribuan tahun yang lalu.');
        }
    }

    // ==========================================
    // MIKROSKOP DIGITAL
    // ==========================================
    var samples = document.querySelectorAll('.glass-sample');
    var mikroInfo = document.getElementById('mikroskop-info');
    var mikroDefaultText = 'Klik salah satu gelas untuk memeriksanya!';

    function resetMikroskop() {
        document.querySelectorAll('.lens-overlay').forEach(function (l) { l.classList.remove('show'); });
        samples.forEach(function (sample) { sample.setAttribute('aria-pressed', 'false'); });
        if (mikroInfo) {
            mikroInfo.textContent = mikroDefaultText;
            mikroInfo.style.color = '';
        }
    }

    function inspectSample(sample) {
        var lens = sample.querySelector('.lens-overlay');
        var wasOpen = !!(lens && lens.classList.contains('show'));

        resetMikroskop();
        if (wasOpen || !lens) return;

        lens.classList.add('show');
        sample.setAttribute('aria-pressed', 'true');

        var name = sample.getAttribute('data-name');
        var content = sample.getAttribute('data-content');
        var safe = sample.getAttribute('data-safe');

        if (mikroInfo) {
            mikroInfo.textContent = name + ': ' + content;
            mikroInfo.style.color = safe === 'true' ? '#2D6A4F' : safe === 'false' ? '#E63946' : '#F4A261';
        }
    }

    samples.forEach(function (sample) {
        sample.setAttribute('tabindex', '0');
        sample.setAttribute('role', 'button');
        sample.setAttribute('aria-pressed', 'false');
        sample.addEventListener('click', function () {
            inspectSample(sample);
        });
        sample.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inspectSample(sample);
            }
        });
    });

    // Close lenses when clicking outside
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.glass-sample')) {
            resetMikroskop();
        }
    });

    // ==========================================
    // KALKULATOR JEJAK AIR
    // ==========================================
    var kalkuResultEl = document.getElementById('kalku-result');
    var kalkuLiveTotalEl = document.getElementById('kalku-live-total');
    var kalkuLiveStatusEl = document.getElementById('kalku-live-status');
    var kalkuBreakdownEl = document.getElementById('kalku-breakdown');
    var kalkuTipsEl = document.getElementById('kalku-tips');
    var kalkuFeedbackEl = document.getElementById('kalku-feedback');
    var kalkuLevelEl = document.getElementById('kalku-level');
    var kalkuBottlesEl = document.getElementById('kalku-bottles');
    var kalkuWeeklyEl = document.getElementById('kalku-weekly');
    var kalkuTargetEl = document.getElementById('kalku-target');
    var kalkuBiggestEl = document.getElementById('kalku-biggest');
    var kalkuPresetBtns = document.querySelectorAll('.kalku-preset');
    var kalkuTargetDaily = 35;
    var kalkuRates = {
        mandiPerMinute: 6,
        gigi: { mati: 1, nyala: 4 },
        cuci: { hemat: 1, lama: 2 },
        alat: 3
    };
    var kalkuPresets = {
        school: { mandi: 4, gigi: 2, gigiMode: 'mati', cuci: 5, cuciMode: 'hemat', alat: 1, label: 'Hari Sekolah' },
        sport: { mandi: 7, gigi: 2, gigiMode: 'nyala', cuci: 8, cuciMode: 'lama', alat: 2, label: 'Hari Olahraga' },
        holiday: { mandi: 6, gigi: 2, gigiMode: 'mati', cuci: 4, cuciMode: 'lama', alat: 2, label: 'Hari Libur' }
    };
    var kalkulatorVals = {
        preset: 'school',
        mandi: 4,
        gigi: 2,
        gigiMode: 'mati',
        cuci: 5,
        cuciMode: 'hemat',
        alat: 1
    };

    restoreKalkulatorState();

    document.querySelectorAll('.kalku-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var key = btn.getAttribute('data-key');
            var min = parseInt(btn.getAttribute('data-min'), 10);
            var max = parseInt(btn.getAttribute('data-max'), 10);
            var current = kalkulatorVals[key];
            var next = btn.classList.contains('plus') ? current + 1 : current - 1;

            kalkulatorVals[key] = Math.min(max, Math.max(min, next));
            afterKalkulatorChange();
        });
    });

    document.querySelectorAll('.kalku-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var key = btn.getAttribute('data-toggle');
            var value = btn.getAttribute('data-value');
            if (!key) return;
            kalkulatorVals[key] = value;
            afterKalkulatorChange();
        });
    });

    kalkuPresetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var presetId = btn.getAttribute('data-preset');
            if (!kalkuPresets[presetId]) return;
            applyKalkulatorPreset(presetId);
            showToast('Preset ' + kalkuPresets[presetId].label + ' dipakai.', 'success');
        });
    });

    document.getElementById('btn-reset-kalku').addEventListener('click', function () {
        applyKalkulatorPreset('school');
        if (kalkuResultEl) kalkuResultEl.style.display = 'none';
        state.kalkulatorHasAnalysis = false;
        saveState();
        showToast('Simulasi direset ke Hari Sekolah.', 'success');
    });

    document.getElementById('btn-hitung').addEventListener('click', function () {
        var analysis = calculateKalkulator();
        renderKalkulatorResult(analysis);
        if (kalkuResultEl) kalkuResultEl.style.display = 'flex';
        state.kalkulatorInputs = cloneKalkulatorInputs();
        state.kalkulatorLastTotal = analysis.total;
        state.kalkulatorHasAnalysis = true;

        if (!state.kalkulatorDone) {
            state.kalkulatorDone = true;
            saveState();
            addXP(10);
        } else {
            saveState();
        }

        if (analysis.total <= kalkuTargetDaily) showToast('Hebat! Kamu menembus target hemat air!', 'success');
        else if (analysis.total <= 55) showToast('Bagus, tapi masih ada yang bisa dihemat.', 'success');
        else showToast('Yuk tekan lagi pemakaian airmu!', 'error');
    });

    function restoreKalkulatorState() {
        if (state.kalkulatorInputs && typeof state.kalkulatorInputs === 'object') {
            ['preset', 'mandi', 'gigi', 'gigiMode', 'cuci', 'cuciMode', 'alat'].forEach(function (key) {
                if (state.kalkulatorInputs.hasOwnProperty(key)) kalkulatorVals[key] = state.kalkulatorInputs[key];
            });
        }
        inferKalkulatorPreset();
        renderKalkulator();
        if (state.kalkulatorHasAnalysis) {
            if (kalkuResultEl) kalkuResultEl.style.display = 'flex';
            renderKalkulatorResult(calculateKalkulator());
        } else if (kalkuResultEl) {
            kalkuResultEl.style.display = 'none';
        }
    }

    function applyKalkulatorPreset(presetId) {
        var preset = kalkuPresets[presetId];
        if (!preset) return;
        kalkulatorVals.preset = presetId;
        ['mandi', 'gigi', 'gigiMode', 'cuci', 'cuciMode', 'alat'].forEach(function (key) {
            kalkulatorVals[key] = preset[key];
        });
        afterKalkulatorChange();
    }

    function afterKalkulatorChange() {
        inferKalkulatorPreset();
        renderKalkulator();
        state.kalkulatorInputs = cloneKalkulatorInputs();
        state.kalkulatorLastTotal = calculateKalkulator().total;
        saveState();
        if (kalkuResultEl && kalkuResultEl.style.display !== 'none') renderKalkulatorResult(calculateKalkulator());
    }

    function inferKalkulatorPreset() {
        var matched = 'custom';
        Object.keys(kalkuPresets).forEach(function (presetId) {
            var preset = kalkuPresets[presetId];
            if (
                preset.mandi === kalkulatorVals.mandi &&
                preset.gigi === kalkulatorVals.gigi &&
                preset.gigiMode === kalkulatorVals.gigiMode &&
                preset.cuci === kalkulatorVals.cuci &&
                preset.cuciMode === kalkulatorVals.cuciMode &&
                preset.alat === kalkulatorVals.alat
            ) matched = presetId;
        });
        kalkulatorVals.preset = matched;
    }

    function renderKalkulator() {
        setText('val-mandi', kalkulatorVals.mandi);
        setText('val-gigi', kalkulatorVals.gigi);
        setText('val-cuci', kalkulatorVals.cuci);
        setText('val-alat', kalkulatorVals.alat);

        kalkuPresetBtns.forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-preset') === kalkulatorVals.preset);
        });
        document.querySelectorAll('.kalku-toggle').forEach(function (btn) {
            var key = btn.getAttribute('data-toggle');
            btn.classList.toggle('active', kalkulatorVals[key] === btn.getAttribute('data-value'));
        });

        var analysis = calculateKalkulator();
        if (kalkuLiveTotalEl) kalkuLiveTotalEl.textContent = formatLiters(analysis.total) + ' / hari';
        if (kalkuLiveStatusEl) kalkuLiveStatusEl.textContent = analysis.liveSummary;
    }

    function renderKalkulatorResult(analysis) {
        setText('result-liters', formatRoundNumber(analysis.total));
        setText('kalku-bottles', formatRoundNumber(analysis.bottles) + ' botol');
        setText('kalku-weekly', formatRoundNumber(analysis.weekly) + ' L');
        setText('kalku-biggest', analysis.biggest ? analysis.biggest.label : 'Belum ada aktivitas');
        setText('kalku-target', analysis.targetMessage);
        if (kalkuFeedbackEl) kalkuFeedbackEl.textContent = analysis.feedback;
        if (kalkuLevelEl) {
            kalkuLevelEl.textContent = analysis.statusLabel;
            kalkuLevelEl.className = 'kalku-status-badge ' + analysis.statusTone;
        }

        renderKalkuBreakdown(analysis.breakdown, analysis.total);
        renderKalkuTips(analysis.tips);
    }

    function renderKalkuBreakdown(breakdown, total) {
        if (!kalkuBreakdownEl) return;
        kalkuBreakdownEl.innerHTML = '';

        breakdown.forEach(function (item) {
            var pct = total > 0 ? (item.total / total) * 100 : 0;
            var card = document.createElement('div');
            card.className = 'kalku-breakdown-item';
            card.innerHTML =
                '<div class="kalku-breakdown-head"><span>' + item.label + '</span><strong>' + formatLiters(item.total) + '</strong></div>' +
                '<div class="kalku-breakdown-track"><div class="kalku-breakdown-fill" style="width:' + pct + '%"></div></div>' +
                '<p class="kalku-breakdown-note">' + item.detail + '</p>';
            kalkuBreakdownEl.appendChild(card);
        });
    }

    function renderKalkuTips(tips) {
        if (!kalkuTipsEl) return;
        kalkuTipsEl.innerHTML = '';

        if (!tips.length) {
            var empty = document.createElement('div');
            empty.className = 'kalku-empty';
            empty.textContent = 'Kebiasaanmu sudah rapi. Pertahankan pola hemat air ini besok juga.';
            kalkuTipsEl.appendChild(empty);
            return;
        }

        tips.forEach(function (tip) {
            var item = document.createElement('div');
            item.className = 'kalku-tip';
            item.innerHTML = '<strong>Hemat ' + formatLiters(tip.savings) + ':</strong> ' + tip.text;
            kalkuTipsEl.appendChild(item);
        });
    }

    function calculateKalkulator() {
        var mandiTotal = kalkulatorVals.mandi * kalkuRates.mandiPerMinute;
        var gigiRate = kalkuRates.gigi[kalkulatorVals.gigiMode];
        var gigiTotal = kalkulatorVals.gigi * gigiRate;
        var cuciRate = kalkuRates.cuci[kalkulatorVals.cuciMode];
        var cuciTotal = kalkulatorVals.cuci * cuciRate;
        var alatTotal = kalkulatorVals.alat * kalkuRates.alat;
        var total = mandiTotal + gigiTotal + cuciTotal + alatTotal;
        var breakdown = [
            { key: 'mandi', label: 'Mandi', total: mandiTotal, detail: kalkulatorVals.mandi + ' menit x ' + kalkuRates.mandiPerMinute + ' L' },
            { key: 'gigi', label: 'Gosok Gigi', total: gigiTotal, detail: kalkulatorVals.gigi + ' kali x ' + gigiRate + ' L (' + (kalkulatorVals.gigiMode === 'mati' ? 'keran mati' : 'keran nyala') + ')' },
            { key: 'cuci', label: 'Cuci Tangan', total: cuciTotal, detail: kalkulatorVals.cuci + ' kali x ' + cuciRate + ' L (' + (kalkulatorVals.cuciMode === 'hemat' ? 'cepat & hemat' : 'lama-lama') + ')' },
            { key: 'alat', label: 'Cuci Wadah', total: alatTotal, detail: kalkulatorVals.alat + ' sesi x ' + kalkuRates.alat + ' L' }
        ].sort(function (a, b) { return b.total - a.total; });
        var biggest = breakdown[0] && breakdown[0].total > 0 ? breakdown[0] : null;
        var status = getKalkulatorStatus(total);
        var tips = buildKalkulatorTips();
        var diff = kalkuTargetDaily - total;

        return {
            total: total,
            weekly: total * 7,
            bottles: total === 0 ? 0 : Math.round((total * 1000) / 600),
            breakdown: breakdown,
            biggest: biggest,
            statusLabel: status.label,
            statusTone: status.tone,
            liveSummary: status.live,
            feedback: buildKalkulatorFeedback(total, biggest, diff),
            targetMessage: diff >= 0 ? 'Kamu berada ' + formatLiters(diff) + ' di bawah target harian.' : 'Pemakaianmu ' + formatLiters(Math.abs(diff)) + ' di atas target harian.',
            tips: tips
        };
    }

    function getKalkulatorStatus(total) {
        if (total <= 25) return { label: 'Super Hemat', tone: 'tone-great', live: 'Luar biasa, kebiasaanmu sudah sangat hemat air.' };
        if (total <= 40) return { label: 'Cukup Hemat', tone: 'tone-good', live: 'Kamu sudah cukup hemat, tinggal sedikit lagi untuk lebih mantap.' };
        if (total <= 55) return { label: 'Siaga Air', tone: 'tone-warn', live: 'Masih aman, tapi ada kebiasaan yang perlu dirapikan.' };
        return { label: 'Boros Air', tone: 'tone-alert', live: 'Waktunya mengubah satu atau dua kebiasaan paling boros.' };
    }

    function buildKalkulatorFeedback(total, biggest, diff) {
        if (total === 0) return 'Belum ada kebiasaan yang dihitung. Coba atur harimu dulu lalu lihat analisisnya.';
        if (!biggest) return 'Semua kegiatanmu masih nol. Ini hari yang benar-benar hemat air.';
        if (diff >= 0) return 'Keren! Total harianmu masih di bawah target. Aktivitas terbesar hari ini adalah ' + biggest.label.toLowerCase() + ', jadi pertahankan bagian itu agar tetap singkat dan hemat.';
        return 'Total harianmu masih melewati target. Fokus dulu pada ' + biggest.label.toLowerCase() + ' karena bagian itulah yang paling besar pengaruhnya.';
    }

    function buildKalkulatorTips() {
        var tips = [];

        if (kalkulatorVals.mandi > 4) {
            tips.push({
                savings: (kalkulatorVals.mandi - 4) * kalkuRates.mandiPerMinute,
                text: 'Kurangi mandi menjadi 4 menit. Gunakan lagu pendek sebagai pengingat waktu.'
            });
        }
        if (kalkulatorVals.gigi > 0 && kalkulatorVals.gigiMode === 'nyala') {
            tips.push({
                savings: kalkulatorVals.gigi * (kalkuRates.gigi.nyala - kalkuRates.gigi.mati),
                text: 'Matikan keran saat gosok gigi, lalu nyalakan lagi saat membilas.'
            });
        }
        if (kalkulatorVals.cuci > 0 && kalkulatorVals.cuciMode === 'lama') {
            tips.push({
                savings: kalkulatorVals.cuci * (kalkuRates.cuci.lama - kalkuRates.cuci.hemat),
                text: 'Basahi tangan seperlunya, sabuni, lalu bilas cepat agar tetap bersih dan hemat.'
            });
        }
        if (kalkulatorVals.alat > 1) {
            tips.push({
                savings: (kalkulatorVals.alat - 1) * kalkuRates.alat,
                text: 'Gabungkan cuci kotak makan dan alat makan jadi satu sesi saja.'
            });
        }

        tips.sort(function (a, b) { return b.savings - a.savings; });
        return tips.slice(0, 3);
    }

    function cloneKalkulatorInputs() {
        return {
            preset: kalkulatorVals.preset,
            mandi: kalkulatorVals.mandi,
            gigi: kalkulatorVals.gigi,
            gigiMode: kalkulatorVals.gigiMode,
            cuci: kalkulatorVals.cuci,
            cuciMode: kalkulatorVals.cuciMode,
            alat: kalkulatorVals.alat
        };
    }

    function setText(id, value) {
        var el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    function formatLiters(value) {
        return formatRoundNumber(value) + ' L';
    }

    function formatRoundNumber(value) {
        if (Math.round(value) === value) return String(value);
        return value.toFixed(1).replace('.0', '');
    }

    // ==========================================
    // CLOUD BUILDER
    // ==========================================
    var cbStages = [
        {
            type: 'evaporasi',
            label: 'Evaporasi',
            zoneId: 'cbdz-evaporasi',
            title: 'Panaskan air dulu',
            instruction: 'Pilih label Evaporasi, lalu tempelkan ke zona aktif di atas laut.',
            progress: 'Tahap aktif: Evaporasi. Matahari memanaskan permukaan air hingga berubah menjadi uap.',
            result: 'Benar. Matahari memanaskan air laut sehingga muncul uap air yang mulai naik ke atmosfer.',
            answer: 'Air laut memanas lalu berubah jadi uap.',
            scene: 'Langkah 1: panas matahari mulai mengangkat uap air dari lautan.',
            wrong: 'Mulainya dari evaporasi dulu. Air harus dipanaskan matahari sebelum bisa naik ke udara.'
        },
        {
            type: 'kondensasi',
            label: 'Kondensasi',
            zoneId: 'cbdz-kondensasi',
            title: 'Bentuk awannya',
            instruction: 'Sekarang pilih label Kondensasi dan letakkan pada zona aktif di langit.',
            progress: 'Tahap aktif: Kondensasi. Uap air mendingin lalu berkumpul membentuk awan.',
            result: 'Tepat. Uap air yang naik mendingin dan berkumpul menjadi awan di atmosfer.',
            answer: 'Uap air mendingin dan membentuk awan.',
            scene: 'Langkah 2: uap air berkumpul dan awan mulai terbentuk.',
            wrong: 'Setelah air menguap, tahap berikutnya adalah kondensasi. Uap air harus berkumpul menjadi awan dulu.'
        },
        {
            type: 'presipitasi',
            label: 'Presipitasi',
            zoneId: 'cbdz-presipitasi',
            title: 'Turunkan hujannya',
            instruction: 'Terakhir, pilih Presipitasi agar awan menurunkan hujan ke bumi.',
            progress: 'Tahap aktif: Presipitasi. Saat awan sudah penuh, air turun kembali sebagai hujan.',
            result: 'Mantap. Awan yang penuh akhirnya menurunkan air kembali ke bumi sebagai hujan.',
            answer: 'Awan melepaskan hujan ke bumi.',
            scene: 'Langkah 3: awan yang penuh mulai menurunkan hujan.',
            wrong: 'Tahap terakhir adalah presipitasi. Setelah awan terbentuk, air turun kembali ke bumi sebagai hujan.'
        }
    ];
    var cbLabels = document.querySelectorAll('.cb-label');
    var cbDropzones = document.querySelectorAll('.cb-dropzone');
    var cbStagePills = document.querySelectorAll('.cb-stage-pill');
    var cbResult = document.getElementById('cb-result');
    var cbProgressCount = document.getElementById('cb-progress-count');
    var cbProgressCopy = document.getElementById('cb-progress-copy');
    var cbStatusBadge = document.getElementById('cb-status-badge');
    var cbHelperTitle = document.getElementById('cb-helper-title');
    var cbHelperText = document.getElementById('cb-helper-text');
    var cbSelection = document.getElementById('cb-selection');
    var cbSceneCaption = document.getElementById('cb-scene-caption');
    var cbSceneRoot = document.querySelector('.cb-scene');
    var btnResetGame1 = document.getElementById('btn-reset-game1');
    var cbCorrectCount = 0;
    var cbPlacedTypes = {};
    var cbSelectedType = '';
    var draggedLabel = null;
    var cbTouchClone = null;
    var cbRainTimer = null;
    var cbDragGhost = null;
    var cbIgnoreLabelClick = '';
    var cbIgnoreZoneClick = '';

    function getCBStageByType(type) {
        for (var i = 0; i < cbStages.length; i++) {
            if (cbStages[i].type === type) return cbStages[i];
        }
        return null;
    }

    function getCBCurrentStage() {
        return cbStages[cbCorrectCount] || null;
    }

    function getCBLabelByType(type) {
        for (var i = 0; i < cbLabels.length; i++) {
            if (cbLabels[i].getAttribute('data-type') === type) return cbLabels[i];
        }
        return null;
    }

    function getCBTokenMarkup(type, extraClass) {
        var label = getCBLabelByType(type);
        if (!label) return '';
        var token = label.querySelector('.cb-token-shell');
        if (!token) return '';
        var clone = token.cloneNode(true);
        clone.classList.remove('is-placeholder');
        if (extraClass) clone.classList.add(extraClass);
        return clone.outerHTML;
    }

    function buildCBGhost(type) {
        var markup = getCBTokenMarkup(type, 'cb-placed-token');
        if (!markup) return null;
        var ghost = document.createElement('div');
        ghost.className = 'cb-drag-ghost';
        ghost.innerHTML = markup;
        document.body.appendChild(ghost);
        return ghost;
    }

    function removeCBDragGhost() {
        if (cbDragGhost && cbDragGhost.parentNode) cbDragGhost.parentNode.removeChild(cbDragGhost);
        cbDragGhost = null;
    }

    function clearCBDropHover() {
        cbDropzones.forEach(function (dz) { dz.classList.remove('drag-over'); });
    }

    function removeCBTouchClone() {
        if (cbTouchClone && cbTouchClone.parentNode) cbTouchClone.parentNode.removeChild(cbTouchClone);
        cbTouchClone = null;
    }

    function moveCBTouchClone(touch) {
        if (!cbTouchClone) return;
        cbTouchClone.style.left = touch.clientX + 'px';
        cbTouchClone.style.top = (touch.clientY - 12) + 'px';
    }

    function findCBDropzoneAt(x, y) {
        for (var i = 0; i < cbDropzones.length; i++) {
            var rect = cbDropzones[i].getBoundingClientRect();
            if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return cbDropzones[i];
        }
        return null;
    }

    function setCBResult(text, isSuccess) {
        if (!cbResult) return;
        cbResult.textContent = text;
        cbResult.classList.toggle('is-success', !!isSuccess);
    }

    function setCBSelectedType(type) {
        if (!type || cbPlacedTypes[type]) return;
        cbSelectedType = cbSelectedType === type ? '' : type;
        syncCloudBuilderUI();
    }

    function syncCloudBuilderUI() {
        var currentStage = getCBCurrentStage();
        var selectedStage = getCBStageByType(cbSelectedType);

        if (cbProgressCount) cbProgressCount.textContent = cbCorrectCount + '/' + cbStages.length;
        if (cbProgressCopy) cbProgressCopy.textContent = currentStage ? currentStage.progress : 'Semua tahap selesai. Uap air sudah naik, menjadi awan, lalu turun lagi sebagai hujan.';

        if (cbStatusBadge) {
            cbStatusBadge.textContent = currentStage ? 'Tahap ' + (cbCorrectCount + 1) + ' aktif' : 'Siklus lengkap';
            cbStatusBadge.classList.toggle('complete', !currentStage);
        }

        if (cbHelperTitle) cbHelperTitle.textContent = currentStage ? currentStage.title : 'Awan selesai dibangun';
        if (cbHelperText) {
            if (!currentStage) {
                cbHelperText.textContent = 'Kamu berhasil menyusun urutan siklus air dengan benar. Tekan mulai ulang kalau ingin melihat animasinya lagi dari awal.';
            } else if (selectedStage && selectedStage.type !== currentStage.type) {
                cbHelperText.textContent = 'Label yang dipilih belum cocok. Untuk tahap ini, yang dibutuhkan adalah ' + currentStage.label + '.';
            } else if (selectedStage) {
                cbHelperText.textContent = 'Bagus. Sekarang tempelkan ' + selectedStage.label + ' ke target yang sedang menyala.';
            } else {
                cbHelperText.textContent = currentStage.instruction;
            }
        }

        if (cbSelection) {
            cbSelection.innerHTML = selectedStage ? getCBTokenMarkup(selectedStage.type, 'cb-placed-token') + ' <span>Token terpilih: ' + selectedStage.label + '.</span>' : 'Belum ada token dipilih.';
            cbSelection.classList.toggle('has-selection', !!selectedStage);
        }

        if (cbSceneCaption) cbSceneCaption.textContent = currentStage ? currentStage.scene : 'Selesai. Siklus air lengkap: air menguap, membentuk awan, lalu turun kembali sebagai hujan.';

        cbStagePills.forEach(function (pill, index) {
            pill.classList.toggle('is-done', index < cbCorrectCount);
            pill.classList.toggle('is-active', !!currentStage && index === cbCorrectCount);
            pill.classList.toggle('is-locked', !!currentStage && index > cbCorrectCount);
        });

        cbDropzones.forEach(function (dz) {
            var stageIndex = parseInt(dz.getAttribute('data-stage'), 10);
            var zoneType = dz.getAttribute('data-expect');
            var stageMeta = getCBStageByType(zoneType);
            var answerEl = dz.querySelector('.cb-zone-answer');
            var isPlaced = !!cbPlacedTypes[zoneType];
            var isActive = !!currentStage && stageIndex === cbCorrectCount;
            var isLocked = !!currentStage && stageIndex > cbCorrectCount;

            dz.classList.toggle('correct', isPlaced);
            dz.classList.toggle('is-active', isActive);
            dz.classList.toggle('is-locked', isLocked);
            dz.setAttribute('aria-disabled', isActive ? 'false' : 'true');
            if (answerEl) answerEl.innerHTML = isPlaced && stageMeta ? getCBTokenMarkup(zoneType, 'cb-placed-token') : '';
        });

        cbLabels.forEach(function (label) {
            var type = label.getAttribute('data-type');
            var isPlaced = !!cbPlacedTypes[type];
            var isSelected = !!cbSelectedType && cbSelectedType === type && !isPlaced;
            label.classList.toggle('placed', isPlaced);
            label.classList.toggle('selected', isSelected);
            label.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });
    }

    function pulseCBZone(zoneId) {
        var zone = document.getElementById(zoneId);
        if (!zone) return;
        zone.classList.add('drag-over');
        setTimeout(function () { zone.classList.remove('drag-over'); }, 420);
    }

    function animateCBStage(type) {
        if (cbSceneRoot) {
            if (type === 'evaporasi') cbSceneRoot.classList.add('show-evap');
            if (type === 'kondensasi') cbSceneRoot.classList.add('show-cloud');
            if (type === 'presipitasi') cbSceneRoot.classList.add('show-rain');
        }
        if (type === 'evaporasi') {
            animSVG('cb-evap', 1, 800);
            animSVG('cb-sun', null, null, function (el) { el.setAttribute('opacity', '0.95'); });
            animSVG('cb-sun-rays', null, null, function (el) { el.setAttribute('opacity', '0.65'); });
        } else if (type === 'kondensasi') {
            animSVG('cb-cloud', 1, 800);
        } else if (type === 'presipitasi') {
            animSVG('cb-cloud', 1, 400);
            if (cbRainTimer) clearTimeout(cbRainTimer);
            cbRainTimer = setTimeout(function () {
                animSVG('cb-rain', 1, 650);
                cbRainTimer = null;
            }, 260);
        }
    }

    function finishCloudBuilder(firstCompletion) {
        state.game1Done = true;
        state.cbScore = Math.max(state.cbScore, 100);
        saveState();
        updateProgressBar();
        if (cbSceneRoot) cbSceneRoot.classList.add('is-complete');
        setCBResult('Luar biasa. Kamu berhasil membangun siklus air lengkap: air menguap, berkumpul jadi awan, lalu turun lagi sebagai hujan.', true);
        syncCloudBuilderUI();
        showToast('Cloud Builder selesai. Hujan berhasil turun!', 'success');
        if (firstCompletion) addXP(20);
    }

    function handleCBAttempt(dz, type, labelEl) {
        var currentStage = getCBCurrentStage();
        if (!dz || !currentStage) return;
        if (!type) {
            setCBResult('Pilih salah satu label dulu, lalu tempelkan ke target yang sedang menyala.', false);
            showToast('Pilih label dulu ya.', 'error');
            pulseCBZone(currentStage.zoneId);
            return;
        }

        var zoneType = dz.getAttribute('data-expect');
        if (cbPlacedTypes[type]) return;

        if (zoneType !== currentStage.type) {
            setCBResult('Fokus dulu ke tahap ' + (cbCorrectCount + 1) + ': ' + currentStage.label + '.', false);
            dz.classList.add('shake');
            setTimeout(function () { dz.classList.remove('shake'); }, 500);
            pulseCBZone(currentStage.zoneId);
            showToast('Urutannya belum pas. Kerjakan tahap aktif dulu.', 'error');
            return;
        }

        if (type !== currentStage.type) {
            setCBResult(currentStage.wrong, false);
            dz.classList.add('shake');
            setTimeout(function () { dz.classList.remove('shake'); }, 500);
            showToast('Belum tepat. Coba label lain.', 'error');
            return;
        }

        cbPlacedTypes[type] = true;
        cbSelectedType = '';
        cbCorrectCount++;
        if (labelEl) labelEl.classList.add('placed');
        animateCBStage(type);
        setCBResult(currentStage.result, false);
        showToast('Benar. ' + currentStage.label + ' berhasil dipasang.', 'success');
        syncCloudBuilderUI();

        if (cbCorrectCount >= cbStages.length) {
            finishCloudBuilder(!state.game1Done);
        }
    }

    function resetCloudBuilder() {
        cbCorrectCount = 0;
        cbPlacedTypes = {};
        cbSelectedType = '';
        draggedLabel = null;
        removeCBTouchClone();
        removeCBDragGhost();
        clearCBDropHover();
        if (cbRainTimer) {
            clearTimeout(cbRainTimer);
            cbRainTimer = null;
        }
        if (cbSceneRoot) cbSceneRoot.classList.remove('show-evap', 'show-cloud', 'show-rain', 'is-complete');
        cbDropzones.forEach(function (dz) {
            dz.classList.remove('correct', 'drag-over', 'shake', 'is-active', 'is-locked');
        });
        cbLabels.forEach(function (label) {
            label.classList.remove('placed', 'selected');
            label.style.opacity = '1';
        });
        setStaticOpacity('cb-sun', '0.5');
        setStaticOpacity('cb-sun-rays', '0');
        setStaticOpacity('cb-evap', '0');
        setStaticOpacity('cb-cloud', '0');
        setStaticOpacity('cb-rain', '0');
        setCBResult('Saat semua tahap selesai, awan akan terbentuk lalu hujan turun.', false);
        syncCloudBuilderUI();
    }

    if (btnResetGame1) {
        btnResetGame1.addEventListener('click', function () {
            resetCloudBuilder();
            showToast('Misi Cloud Builder diulang dari awal.', 'success');
        });
    }

    cbLabels.forEach(function (label) {
        var type = label.getAttribute('data-type');

        label.addEventListener('click', function () {
            if (cbIgnoreLabelClick === type) {
                cbIgnoreLabelClick = '';
                return;
            }
            if (label.classList.contains('placed')) return;
            setCBSelectedType(type);
        });

        label.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (label.classList.contains('placed')) return;
                setCBSelectedType(type);
            }
        });

        label.addEventListener('dragstart', function (e) {
            if (label.classList.contains('placed')) {
                e.preventDefault();
                return;
            }
            draggedLabel = label;
            cbSelectedType = type;
            syncCloudBuilderUI();
            if (e.dataTransfer) {
                e.dataTransfer.setData('text/plain', type);
                e.dataTransfer.effectAllowed = 'move';
                removeCBDragGhost();
                cbDragGhost = buildCBGhost(type);
                if (cbDragGhost) e.dataTransfer.setDragImage(cbDragGhost, 31, 31);
            }
            setTimeout(function () { label.style.opacity = '0.55'; }, 0);
        });

        label.addEventListener('dragend', function () {
            label.style.opacity = '1';
            draggedLabel = null;
            clearCBDropHover();
            removeCBDragGhost();
        });

        label.addEventListener('touchstart', function (e) {
            if (label.classList.contains('placed')) return;
            cbIgnoreLabelClick = type;
            draggedLabel = label;
            cbSelectedType = type;
            syncCloudBuilderUI();
            removeCBTouchClone();
            cbTouchClone = buildCBGhost(type);
            if (!cbTouchClone) return;
            cbTouchClone.style.left = '0';
            cbTouchClone.style.top = '0';
            cbTouchClone.style.zIndex = '9999';
            cbTouchClone.style.opacity = '0.98';
            cbTouchClone.style.transform = 'translate(-50%,-40%) scale(1.1)';
            moveCBTouchClone(e.touches[0]);
        }, { passive: false });

        label.addEventListener('touchmove', function (e) {
            if (!cbTouchClone) return;
            e.preventDefault();
            moveCBTouchClone(e.touches[0]);
            clearCBDropHover();
            var hoveredZone = findCBDropzoneAt(e.touches[0].clientX, e.touches[0].clientY);
            if (hoveredZone) hoveredZone.classList.add('drag-over');
        }, { passive: false });

        label.addEventListener('touchend', function (e) {
            var dropZone = findCBDropzoneAt(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
            removeCBTouchClone();
            clearCBDropHover();
            if (dropZone) handleCBAttempt(dropZone, type, label);
            draggedLabel = null;
        });
    });

    cbDropzones.forEach(function (dz) {
        dz.addEventListener('click', function () {
            if (cbIgnoreZoneClick === dz.id) {
                cbIgnoreZoneClick = '';
                return;
            }
            handleCBAttempt(dz, cbSelectedType, getCBLabelByType(cbSelectedType));
        });

        dz.addEventListener('touchstart', function () {
            dz.classList.add('drag-over');
        }, { passive: true });

        dz.addEventListener('touchend', function (e) {
            e.preventDefault();
            cbIgnoreZoneClick = dz.id;
            dz.classList.remove('drag-over');
            handleCBAttempt(dz, cbSelectedType, getCBLabelByType(cbSelectedType));
        }, { passive: false });

        dz.addEventListener('touchcancel', function () {
            dz.classList.remove('drag-over');
        }, { passive: true });

        dz.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCBAttempt(dz, cbSelectedType, getCBLabelByType(cbSelectedType));
            }
        });

        dz.addEventListener('dragover', function (e) {
            e.preventDefault();
            dz.classList.add('drag-over');
        });

        dz.addEventListener('dragleave', function () {
            dz.classList.remove('drag-over');
        });

        dz.addEventListener('drop', function (e) {
            e.preventDefault();
            dz.classList.remove('drag-over');
            handleCBAttempt(dz, e.dataTransfer ? e.dataTransfer.getData('text/plain') : cbSelectedType, draggedLabel);
        });
    });

    function setStaticOpacity(id, value) {
        var el = document.getElementById(id);
        if (el) el.setAttribute('opacity', value);
    }

    function animSVG(id, tOp, dur, fn) {
        var el = document.getElementById(id); if (!el) return;
        if (fn) { fn(el); return; } if (tOp == null) return;
        var cur = parseFloat(el.getAttribute('opacity')) || 0;
        var diff = tOp - cur; var d = dur || 500; var start = null;
        function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / d, 1);
            el.setAttribute('opacity', cur + diff * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // ==========================================
    // DAERAH RESAPAN
    // ==========================================
    var btnSiram = document.getElementById('btn-siram');
    var btnResetSiram = document.getElementById('btn-reset-siram');
    var resapanExplanation = document.getElementById('resapan-explanation');
    var resapanPanels = document.querySelectorAll('.resapan-panel');
    var resapanTimers = [];
    var resapanFactShown = false;

    if (btnSiram) {
        btnSiram.addEventListener('click', function () {
            if (btnSiram.disabled) return;

            btnSiram.disabled = true;
            btnSiram.style.display = 'none';
            if (btnResetSiram) btnResetSiram.style.display = 'inline-flex';
            resapanPanels.forEach(function (panel) { panel.classList.add('pouring'); });

            setOpacityForMany(['rain-tanah', 'rain-aspal'], 1, 350);

            resapanTimers.push(setTimeout(function () {
                setOpacityForMany(['seep-tanah', 'result-tanah'], 1, 500);
            }, 650));

            resapanTimers.push(setTimeout(function () {
                setOpacityForMany(['flood-aspal', 'result-aspal'], 1, 500);
            }, 950));

            resapanTimers.push(setTimeout(function () {
                if (resapanExplanation) resapanExplanation.style.display = 'block';
                if (!resapanFactShown) {
                    resapanFactShown = true;
                    showFunFact('Akar tanaman membantu membuat tanah tetap gembur, sehingga air hujan tidak langsung lari ke sungai dan memicu banjir.');
                }
            }, 1200));
        });
    }

    if (btnResetSiram) btnResetSiram.addEventListener('click', resetResapanSimulation);

    function resetResapanSimulation() {
        clearTimers(resapanTimers);
        setOpacityForMany(['rain-tanah', 'seep-tanah', 'result-tanah', 'rain-aspal', 'flood-aspal', 'result-aspal'], 0, 180);
        resapanPanels.forEach(function (panel) { panel.classList.remove('pouring'); });
        if (resapanExplanation) resapanExplanation.style.display = 'none';
        if (btnSiram) {
            btnSiram.disabled = false;
            btnSiram.style.display = 'inline-flex';
        }
        if (btnResetSiram) btnResetSiram.style.display = 'none';
    }

    function setOpacityForMany(ids, opacity, duration) {
        ids.forEach(function (id) { animSVG(id, opacity, duration); });
    }

    function clearTimers(timers) {
        while (timers.length) clearTimeout(timers.pop());
    }

    // ==========================================
    // STOP THE LEAK
    // ==========================================
    var leakSpots = document.querySelectorAll('.leak-spot');
    var leakTimerEl = document.getElementById('leak-timer');
    var leakScoreEl = document.getElementById('leak-score');
    var btnStartLeak = document.getElementById('btn-start-leak');
    var leakResultEl = document.getElementById('leak-result');
    var leakInterval = null, leakTime = 30, leakFixed = 0, leakTotal = 6, leakActive = false;

    function resetLeakGame() {
        clearInterval(leakInterval);
        leakTime = 30; leakFixed = 0; leakActive = false;
        if (leakTimerEl) leakTimerEl.textContent = '30';
        if (leakScoreEl) leakScoreEl.textContent = '0';
        if (leakResultEl) leakResultEl.textContent = '';
        if (btnStartLeak) {
            btnStartLeak.style.display = 'inline-flex';
            btnStartLeak.textContent = 'Mulai Misi!';
            btnStartLeak.setAttribute('data-mode', 'start');
        }
        leakSpots.forEach(function (s) { s.classList.remove('fixed'); s.setAttribute('data-fixed', 'false'); });
    }

    if (btnStartLeak) {
        btnStartLeak.addEventListener('click', function () {
            if (btnStartLeak.getAttribute('data-mode') === 'replay') resetLeakGame();
            if (leakActive) return;
            leakActive = true;
            btnStartLeak.setAttribute('data-mode', 'playing');
            btnStartLeak.style.display = 'none';
            showToast('Misi dimulai! Klik kebocorannya!', 'success');
            leakInterval = setInterval(function () {
                leakTime--;
                if (leakTimerEl) leakTimerEl.textContent = leakTime;
                if (leakTime <= 0) { clearInterval(leakInterval); leakActive = false; endLeakGame(); }
            }, 1000);
        });
    }

    leakSpots.forEach(function (spot) {
        spot.addEventListener('click', function () {
            if (!leakActive || spot.getAttribute('data-fixed') === 'true') return;
            spot.setAttribute('data-fixed', 'true');
            spot.classList.add('fixed');
            leakFixed++;
            if (leakScoreEl) leakScoreEl.textContent = leakFixed * 8;
            showToast('Diperbaiki! +8 Liter', 'success');
            if (!state.game2Done) addXP(3);
            if (leakFixed >= leakTotal) { clearInterval(leakInterval); leakActive = false; endLeakGame(); }
        });
    });

    function endLeakGame() {
        var alreadyCompleted = state.game2Done;
        var liters = leakFixed * 8;
        var msg = leakFixed >= leakTotal ?
            'Luar biasa! Semua diperbaiki! ' + liters + ' Liter terselamatkan!' :
            'Waktu habis! ' + leakFixed + '/' + leakTotal + ' diperbaiki. ' + liters + ' Liter terselamatkan.';
        if (leakResultEl) leakResultEl.textContent = msg;
        state.game2Done = true;
        state.leakScore = Math.max(state.leakScore, liters);
        saveState();
        if (btnStartLeak) {
            btnStartLeak.style.display = 'inline-flex';
            btnStartLeak.textContent = 'Main Lagi!';
            btnStartLeak.setAttribute('data-mode', 'replay');
        }
        if (!alreadyCompleted) {
            if (leakFixed >= leakTotal) addXP(20);
            else addXP(5);
        }
    }

    // ==========================================
    // QUIZ (10 Questions - Basic + HOTS)
    // ==========================================
    var quizQuestions = [
        { q: 'Apa nama proses air laut berubah menjadi uap?', options: ['Evaporasi', 'Infiltrasi'], answer: 0 },
        { q: 'Ke mana air sungai akhirnya pergi?', options: ['Ke atas gunung', 'Ke laut'], answer: 1 },
        { q: 'Awan yang berat dan gelap akan menyebabkan...', options: ['Pelangi', 'Presipitasi / Hujan'], answer: 1 },
        { q: 'Mengapa kita harus mematikan keran saat gosok gigi?', options: ['Biar tidak berisik', 'Menghemat air bersih'], answer: 1 },
        { q: 'Air yang meresap ke dalam tanah disebut...', options: ['Infiltrasi', 'Kondensasi'], answer: 0 },
        // HOTS
        { q: 'Mengapa daerah resapan air (hutan) sangat penting bagi siklus air?', options: ['Karena hutan itu indah', 'Karena hutan membantu proses infiltrasi agar air meresap ke tanah'], answer: 1 },
        { q: 'Jika semua air laut menguap, apakah air hujan akan terasa asin?', options: ['Ya, karena berasal dari laut', 'Tidak, karena hanya air murni yang menguap saat evaporasi'], answer: 1 },
        { q: 'Apa perbedaan evaporasi dan transpirasi?', options: ['Evaporasi dari air, transpirasi dari tumbuhan', 'Keduanya sama saja'], answer: 0 },
        { q: 'Apa yang terjadi jika hujan turun di tanah yang tertutup beton/aspal?', options: ['Air meresap dengan cepat', 'Air tidak bisa meresap, menyebabkan banjir'], answer: 1 },
        { q: 'Manakah yang merupakan syarat air bersih yang layak diminum?', options: ['Berasa manis dan berwarna biru', 'Tidak berasa, tidak berbau, tidak berwarna'], answer: 1 }
    ];

    var quizCurrent = 0, quizLives = 3, quizCorrect = 0, quizAnswered = false;
    var quizQuestion = document.getElementById('quiz-question');
    var quizOptions = document.getElementById('quiz-options');
    var quizProgressText = document.getElementById('quiz-progress-text');
    var quizHeartsEl = document.getElementById('quiz-hearts');
    var quizFeedbackArea = document.getElementById('quiz-feedback-area');
    var quizGameover = document.getElementById('quiz-gameover');
    var quizCard = document.getElementById('quiz-card');

    function resetQuiz() {
        quizCurrent = 0; quizLives = 3; quizCorrect = 0; quizAnswered = false;
        if (quizGameover) quizGameover.classList.remove('show');
        if (quizCard) quizCard.style.display = 'block';
        if (quizFeedbackArea) quizFeedbackArea.textContent = '';
        if (quizHeartsEl) quizHeartsEl.querySelectorAll('.heart-icon').forEach(function (h) { h.classList.remove('lost', 'shake-heart'); });
        renderQuizQ();
    }

    function renderQuizQ() {
        if (quizCurrent >= quizQuestions.length) { endQuiz(); return; }
        quizAnswered = false;
        var q = quizQuestions[quizCurrent];
        if (quizProgressText) quizProgressText.textContent = 'Soal ' + (quizCurrent + 1) + ' / ' + quizQuestions.length;
        if (quizQuestion) quizQuestion.textContent = q.q;
        if (quizFeedbackArea) quizFeedbackArea.textContent = '';
        if (quizOptions) {
            quizOptions.innerHTML = '';
            ['A', 'B'].forEach(function (letter, idx) {
                var btn = document.createElement('button');
                btn.className = 'quiz-option'; btn.type = 'button';
                btn.innerHTML = '<span class="opt-letter">' + letter + '</span><span>' + q.options[idx] + '</span>';
                btn.addEventListener('click', function () { handleQuizA(idx, btn); });
                quizOptions.appendChild(btn);
            });
        }
    }

    function handleQuizA(sel, btnEl) {
        if (quizAnswered) return;
        quizAnswered = true;
        var q = quizQuestions[quizCurrent];
        var allBtns = quizOptions.querySelectorAll('.quiz-option');
        allBtns.forEach(function (b) { b.classList.add('disabled'); });

        if (sel === q.answer) {
            btnEl.classList.add('correct');
            quizCorrect++;
            showToast('Benar! Hebat!', 'success');
            if (quizFeedbackArea) quizFeedbackArea.textContent = 'Jawaban benar! Keren!';
            if (!state.quizDone) addXP(5);
        } else {
            btnEl.classList.add('wrong');
            allBtns[q.answer].classList.add('correct');
            quizLives--;
            showToast('Salah! Coba lebih teliti!', 'error');
            if (quizFeedbackArea) quizFeedbackArea.textContent = 'Jawabannya: ' + q.options[q.answer];
            if (quizHeartsEl) {
                var hearts = quizHeartsEl.querySelectorAll('.heart-icon');
                if (hearts[quizLives]) hearts[quizLives].classList.add('lost', 'shake-heart');
            }
            if (quizLives <= 0) {
                setTimeout(function () {
                    if (quizCard) quizCard.style.display = 'none';
                    if (quizGameover) quizGameover.classList.add('show');
                }, 1200);
                return;
            }
        }
        setTimeout(function () { quizCurrent++; renderQuizQ(); }, 1800);
    }

    function endQuiz() {
        var alreadyCompleted = state.quizDone;
        if (quizCard) quizCard.style.display = 'none';
        if (quizFeedbackArea) quizFeedbackArea.textContent = 'Kuis selesai! Skor: ' + quizCorrect + '/' + quizQuestions.length;
        state.quizDone = true;
        state.quizScore = Math.max(state.quizScore, quizCorrect);
        saveState();
        if (!alreadyCompleted) addXP(20);
        setTimeout(function () {
            if (quizFeedbackArea) {
                var btn = document.createElement('button');
                btn.className = 'btn-primary'; btn.type = 'button'; btn.textContent = 'Lihat Sertifikat'; btn.style.marginTop = '14px';
                btn.addEventListener('click', function () { showScreen('screen-cert'); populateCert(); });
                quizFeedbackArea.appendChild(document.createElement('br'));
                quizFeedbackArea.appendChild(btn);
            }
        }, 500);
    }

    document.getElementById('btn-retry-quiz').addEventListener('click', function () { resetQuiz(); });
    renderQuizQ();

    // ==========================================
    // CERTIFICATE
    // ==========================================
    var inputNama = document.getElementById('input-nama');
    var certNamaDisplay = document.getElementById('cert-nama-display');

    if (inputNama) {
        inputNama.addEventListener('input', function () {
            var name = inputNama.value.trim() || 'Sang Penjaga Mata Air';
            if (certNamaDisplay) certNamaDisplay.textContent = name;
            state.userName = inputNama.value.trim();
            saveState();
        });
        if (state.userName) inputNama.value = state.userName;
    }

    function populateCert() {
        loadState();
        document.getElementById('cert-xp').textContent = state.userXP;
        document.getElementById('cert-quiz-score').textContent = state.quizScore + ' / ' + quizQuestions.length;
        document.getElementById('cert-leak-score').textContent = state.leakScore + ' Liter';
        if (certNamaDisplay) certNamaDisplay.textContent = state.userName || 'Sang Penjaga Mata Air';
        if (inputNama && state.userName) inputNama.value = state.userName;
        var certDate = document.getElementById('cert-date');
        if (certDate) {
            var n = new Date();
            var m = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
            certDate.textContent = n.getDate() + ' ' + m[n.getMonth()] + ' ' + n.getFullYear();
        }
    }

    document.getElementById('btn-cetak').addEventListener('click', function () { window.print(); });

    // ==========================================
    // INIT
    // ==========================================
    resetMikroskop();
    resetCloudBuilder();
    resetLeakGame();
    resetResapanSimulation();
    updateXPBar();
    updateProgressBar();

})();
