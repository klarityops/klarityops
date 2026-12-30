/* =========================================================
   Inbox Sweep pages: store link, UTM + version pass-through,
   report sign-up form and uninstall reasons.
   Needs the Supabase client (`sb`) created in the page.
   ========================================================= */
(() => {
    'use strict';

    // ---- Chrome Web Store link (live since 10 Dec 2026). UTM tags show up in the store's GA4. ----
    // While empty, every page shows "Coming soon to the Chrome Web Store"
    // and hides the Add to Chrome button and the Reinstall link.
    const CHROME_STORE_LINK = 'https://chromewebstore.google.com/detail/inbox-sweep-by-klarityops/acgcaolfkinlkmflkneenddbcmimmhib?utm_source=klarityops.com&utm_medium=website';
    const ACCESS_FORM_LINK = '/inbox-sweep/report?access=1';

    // Web app link of the welcome email script (kept in the inbox-sweep repo, folder welcome-email).
    // While empty, no email is sent and the page does not mention one.
    const WELCOME_EMAIL_URL = '';
    const SAVE_TIMEOUT_MS = 8000;

    // Values the extension adds to its links. Kept for the browser session
    // so they survive a click from the product page to the report page.
    const PARAM_KEYS = ['utm_source', 'utm_medium', 'v'];
    const ATTRIBUTION_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'referrer', 'first_landing'];

    // Column length limits, matching the checks on the Supabase tables.
    const MAX = { email: 320, firstName: 120, company: 200, details: 4000, url: 2000, userAgent: 1000, param: 200 };

    const $ = (id) => document.getElementById(id);
    const clip = (value, max) => (value || '').trim().slice(0, max) || null;
    const refreshIcons = () => window.lucide?.createIcons();
    const show = (el, visible = true) => { el.hidden = !visible; };

    /** Runs a Supabase call and reports only whether it worked. */
    async function save(label, request) {
        try {
            const timeout = new Promise((_, reject) => { setTimeout(() => reject(new Error('timed out')), SAVE_TIMEOUT_MS); });
            const { error } = await Promise.race([request(), timeout]);
            if (!error) return true;
            console.error(`${label} failed:`, error);
        } catch (err) {
            console.error(`${label} threw:`, err);
        }
        return false;
    }

    /** Copy to the team's Sheet, one tab per form (selectedOffer picks the tab). Same shape as the booking form (site.js). */
    function copyToSheet(kind, saved, contact, type, note) {
        try {
            const body = JSON.stringify({
                fullName: contact.first_name || '', email: contact.email || '', brandName: contact.company || '', monthlyRevenue: '',
                teamSize: contact.team_size || '', tools: '', painPoint: note || kind,
                selectedOffer: kind, originOffer: type || kind, ctaSource: 'inbox_sweep', pageUrl: window.location.href,
                pageTitle: document.title, submittedAt: new Date().toISOString(), savedToSupabase: saved
            });
            return navigator.sendBeacon(BOOKING_WEBHOOK_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }));
        } catch (err) {
            console.error('Sheet copy failed:', err);
            return false;
        }
    }

    /** Asks the welcome email script to send the install link. True means the request left the browser. */
    function sendWelcomeEmail(lead) {
        if (!WELCOME_EMAIL_URL) return false;
        try {
            const { email, first_name, company, team_size, role, marketing_consent, utm_source } = lead;
            const body = JSON.stringify({ email, first_name, company, team_size, role, marketing_consent, utm_source });
            return navigator.sendBeacon(WELCOME_EMAIL_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }));
        } catch (err) {
            console.error('Welcome email request failed:', err);
            return false;
        }
    }

    /** 'ready' = Chrome or another Chromium browser on a computer, 'browser' = other browser, 'phone' = phone or tablet. */
    function device() {
        const ua = navigator.userAgent;
        const tabletAsMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
        if (navigator.userAgentData?.mobile || tabletAsMac || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return 'phone';
        return /Chrome\/|Chromium\//.test(ua) ? 'ready' : 'browser';
    }

    function readParams() {
        const query = new URLSearchParams(window.location.search);
        const values = {};
        for (const key of PARAM_KEYS) {
            let value = query.get(key);
            try {
                if (value) sessionStorage.setItem(`is_${key}`, value);
                else value = sessionStorage.getItem(`is_${key}`);
            } catch { /* private mode: the URL value is still used */ }
            values[key] = (value || '').slice(0, MAX.param);
        }
        return values;
    }

    function applyParams(values) {
        document.querySelectorAll('input[type="hidden"][data-param]').forEach((input) => {
            input.value = values[input.dataset.param] || '';
        });
        document.querySelectorAll('a[data-keep-params]').forEach((link) => {
            const url = new URL(link.getAttribute('href'), window.location.origin);
            for (const key of PARAM_KEYS) {
                if (values[key] && !url.searchParams.has(key)) url.searchParams.set(key, values[key]);
            }
            link.setAttribute('href', url.pathname + url.search + url.hash);
        });
    }

    function applyStoreLink() {
        document.querySelectorAll('[data-store-link]').forEach((link) => {
            if (CHROME_STORE_LINK) link.href = ACCESS_FORM_LINK;
            show(link, Boolean(CHROME_STORE_LINK));
        });
        document.querySelectorAll('[data-store-soon]').forEach((el) => show(el, !CHROME_STORE_LINK));
    }

    // Where the visitor came from, as captured by getAttribution() in the page head.
    function attribution() {
        const all = typeof getAttribution === 'function' ? getAttribution() : {};
        const out = {};
        for (const key of ATTRIBUTION_KEYS) {
            const long = key === 'referrer' || key === 'first_landing';
            out[key] = clip(all[key], long ? MAX.url : MAX.param);
        }
        return out;
    }

    // ---- Weekly report sign-up (/inbox-sweep/report) ----
    function initReportForm() {
        const form = $('is-report-form');
        if (!form) return;
        const accessMode = new URLSearchParams(window.location.search).get('access') === '1';
        const button = $('is-report-submit');
        const buttonLabel = $('is-report-submit-label');
        const error = $('is-report-err');
        const done = $('is-report-done');
        const titleLead = $('is-report-title-lead');
        const titleHighlight = $('is-report-title-highlight');
        const intro = $('is-report-intro');
        const note = $('is-report-note-copy');
        const doneTitle = $('is-report-done-title');
        const installLink = $('is-access-install-link');
        let originalButtonLabel = buttonLabel.textContent;
        let failures = 0;

        if (accessMode) {
            document.title = 'Get Inbox Sweep access | KlarityOps';
            $('is-help-lead').textContent = 'Stuck?';
            titleLead.textContent = 'Get access to';
            titleHighlight.textContent = 'Inbox Sweep';
            intro.textContent = 'Tell us who you are to get the install link. Inbox Sweep needs Chrome on a computer.';
            originalButtonLabel = 'Get the install link';
            buttonLabel.textContent = originalButtonLabel;
            note.textContent = 'We use these details to give you access and to understand who uses Inbox Sweep. We email you follow ups only if you tick the box.';
            form.querySelectorAll('[data-access-only]').forEach((el) => show(el));
            form.elements.role.required = true; // email and role only; name, company and team size stay optional
        }

        /** What to do next, for the device they are on. */
        const showNextStep = (email, emailed) => {
            const where = device();
            show($('is-report-intro'), false); // it asks for details they have just given
            doneTitle.textContent = 'Your install link is ready.';
            installLink.href = CHROME_STORE_LINK;
            show(installLink, where === 'ready');
            show($('is-steps'), where === 'ready');
            show($('is-elsewhere'), where !== 'ready');
            if (where !== 'ready') {
                doneTitle.textContent = where === 'phone' ? 'Now open it on your computer.' : 'Now open it in Chrome.';
                $('is-elsewhere-copy').textContent = where === 'phone'
                    ? 'Inbox Sweep works in Chrome on a computer, not on phones. Send yourself the link and install it there.'
                    : 'Inbox Sweep works in Chrome. Copy the link and paste it into a Chrome window.';
                const subject = encodeURIComponent('Install Inbox Sweep');
                const body = encodeURIComponent(`Open this in Chrome on your computer:\n${CHROME_STORE_LINK}`);
                $('is-self-email').href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
                show($('is-self-email'), !emailed);
            }
            if (emailed) {
                $('is-emailed-to').textContent = email;
                show($('is-emailed'));
            }
        };

        $('is-copy-link').addEventListener('click', async () => {
            const label = $('is-copy-label');
            try {
                await navigator.clipboard.writeText(CHROME_STORE_LINK);
                label.textContent = 'Link copied';
            } catch {
                const field = $('is-link-field'); // clipboard blocked: show the link so they can copy it by hand
                field.value = CHROME_STORE_LINK;
                show(field);
                field.select();
                label.textContent = 'Copy the link below';
            }
        });

        const showDone = (lead) => {
            if (accessMode) {
                showNextStep(clip(form.elements.email.value, MAX.email) || '', Boolean(lead && sendWelcomeEmail(lead)));
            } else {
                doneTitle.textContent = "You're in. We'll email you when the first report is ready.";
            }
            show(form, false);
            show(done);
            done.focus();
            refreshIcons();
        };

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (button.disabled || !form.reportValidity()) return;
            const fields = form.elements;
            if (fields.hp_check.value) { showDone(); return; } // spam trap: nothing is saved

            button.disabled = true;
            buttonLabel.textContent = 'Saving…';
            show(error, false);

            const contact = {
                email: clip(fields.email.value, MAX.email).toLowerCase(),
                first_name: clip(fields.first_name.value, MAX.firstName),
                company: clip(fields.company.value, MAX.company),
                team_size: fields.team_size.value || null
            };

            if (accessMode) {
                const lead = {
                    ...contact,
                    role: fields.role.value || null,
                    marketing_consent: fields.marketing_consent.checked,
                    ...attribution()
                };
                const saved = await save('Access request', () => sb.from('inbox_sweep_access_requests').insert(lead));
                const copied = copyToSheet('Inbox Sweep access', saved, contact, '', `Role: ${lead.role} | Follow ups: ${lead.marketing_consent ? 'yes' : 'no'}`);
                // Either one is enough. If both fail twice, still show the link: a save must never block the install.
                if (saved || copied || ++failures >= 2) { showDone(lead); return; }
            } else {
                const row = {
                    ...contact,
                    utm_source: fields.utm_source.value || null,
                    utm_medium: fields.utm_medium.value || null,
                    v: fields.v.value || null,
                    page_url: clip(window.location.href, MAX.url),
                    referrer: clip(document.referrer, MAX.url),
                    user_agent: clip(navigator.userAgent, MAX.userAgent)
                };
                const saved = await save('Sign-up', () => sb.from('inbox_sweep_signups').insert(row));
                const copied = copyToSheet('Inbox Sweep weekly report', saved, contact);
                if (saved || copied) { showDone(); return; }
            }

            button.disabled = false;
            buttonLabel.textContent = originalButtonLabel;
            refreshIcons();
            show(error);
        });
    }

    // ---- Uninstall reasons (/inbox-sweep/bye) ----
    function initUninstallPage() {
        const group = $('is-reasons');
        if (!group) return;
        const buttons = [...group.querySelectorAll('.is-reason')];
        const error = $('is-bye-err');
        let picked = ''; // the saved reason
        let rowId = null; // set once a reason is saved; the optional details attach to this row

        const setPicked = (button, picked) => {
            buttons.forEach((b) => { b.disabled = picked; });
            button.classList.toggle('is-picked', picked);
            button.setAttribute('aria-pressed', String(picked));
        };

        buttons.forEach((button) => button.addEventListener('click', async () => {
            if (rowId) return;
            setPicked(button, true);
            show(error, false);
            const id = crypto.randomUUID();
            const saved = await save('Reason', () => sb.from('inbox_sweep_uninstalls').insert({
                id,
                reason: button.dataset.reason,
                v: $('is-bye-v').value || null,
                user_agent: clip(navigator.userAgent, MAX.userAgent)
            }));
            if (!saved) { setPicked(button, false); show(error); return; }
            copyToSheet('Inbox Sweep uninstall', saved, {}, button.dataset.reason, `Version: ${$('is-bye-v').value || 'unknown'}`);
            picked = button.dataset.reason;
            rowId = id;
            show($('is-noted'));
            show($('is-more'));
            refreshIcons();
        }));

        const form = $('is-more-form');
        const sendButton = $('is-more-submit');
        const formError = $('is-more-err');
        const showSent = (email) => {
            show(form, false);
            show($('is-noted'), false); // one thank you at a time
            if (email) $('is-more-done-copy').textContent = `We read every note and will reply to ${email}.`;
            show($('is-more-done'));
            refreshIcons();
        };

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!rowId || sendButton.disabled || !form.reportValidity()) return;
            const details = clip(form.elements.details.value, MAX.details);
            const email = clip(form.elements.email.value, MAX.email);
            if (!details && !email) { showSent(); return; }

            sendButton.disabled = true;
            sendButton.textContent = 'Sending…';
            show(formError, false);
            const saved = await save('Details', () => sb.rpc('inbox_sweep_uninstall_add_details', {
                p_id: rowId, p_details: details, p_email: email ? email.toLowerCase() : null
            }));
            if (saved) { copyToSheet('Inbox Sweep uninstall', saved, { email }, picked, details || '(left an email only)'); showSent(email); return; }

            sendButton.disabled = false;
            sendButton.textContent = 'Send';
            show(formError);
        });
    }

    applyParams(readParams());
    applyStoreLink();
    initReportForm();
    initUninstallPage();
})();
