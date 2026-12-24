// Cookie banner and Google Analytics. Styles are in site/css/main.css, under .cookies

// Paste the Measurement ID from Google Analytics here. It starts with G- and is public.
// While this is empty, Analytics is off and visitors only see a short cookie notice.
const GA_ID = 'G-1CGH7HYWZK';

const CHOICE_COOKIE = GA_ID ? 'SilkThreadAnalytics' : 'SilkThreadcookie';
const COOKIE_DAYS = 180;
const COOKIE_SECONDS = COOKIE_DAYS * 24 * 60 * 60;

window.addEventListener('load', () => {
	const choice = savedChoice();
	if (!GA_ID) {
		if (!choice) showBanner();
		return;
	}
	addSettingsLink();
	if (choice === 'yes') startAnalytics();
	// some browsers send a "don't track me" signal (Global Privacy Control). That counts as Decline
	else if (!choice && !navigator.globalPrivacyControl) showBanner();
});

function savedChoice() {
	const cookie = document.cookie.split('; ').find((item) => item.startsWith(CHOICE_COOKIE + '='));
	return cookie ? cookie.split('=')[1] : '';
}

function saveChoice(value) {
	document.cookie = `${CHOICE_COOKIE}=${value}; max-age=${COOKIE_SECONDS}; path=/; SameSite=Lax; Secure`;
}

// Nothing from Google loads until this runs, and it only runs after someone presses Accept
function startAnalytics() {
	if (window.gtag) return;
	window.dataLayer = window.dataLayer || [];
	window.gtag = function () { window.dataLayer.push(arguments); };
	window.gtag('consent', 'default', {
		analytics_storage: 'granted',
		ad_storage: 'denied',
		ad_user_data: 'denied',
		ad_personalization: 'denied'
	});
	window.gtag('js', new Date());
	window.gtag('config', GA_ID, {
		allow_google_signals: false,
		allow_ad_personalization_signals: false,
		cookie_expires: COOKIE_SECONDS,
		cookie_flags: 'SameSite=Lax;Secure'
	});
	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
	document.head.appendChild(script);
}

function stopAnalytics() {
	if (!window.gtag) return;
	window[`ga-disable-${GA_ID}`] = true;
	const domain = location.hostname.replace(/^www\./, '');
	document.cookie.split('; ').map((item) => item.split('=')[0]).filter((name) => /^_ga(_|$)/.test(name)).forEach((name) => {
		document.cookie = `${name}=; max-age=0; path=/`;
		document.cookie = `${name}=; max-age=0; path=/; domain=.${domain}`;
	});
}

// lets people change their mind later, from the footer of any page
function addSettingsLink() {
	const policyLink = document.querySelector('.footer-css a[href="/usage/"]');
	if (!policyLink) return;
	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'cookie-settings p-p';
	button.textContent = 'Cookie settings';
	button.addEventListener('click', () => { if (!document.querySelector('.cookies')) showBanner(); });
	const line = document.createElement('div');
	line.className = 'text-center';
	line.appendChild(button);
	policyLink.closest('p').after(line);
}

function showBanner() {
	const words = GA_ID
		? 'We\'d like to use Google Analytics cookies to see which pages people visit, so we can improve the site. It\'s up to you, and the site works the same either way.'
		: 'This site only uses the cookies it needs to work and stay secure. No ads, and no tracking cookies.';
	const buttons = GA_ID ? [['Accept', 'yes'], ['Decline', 'no']] : [['Got it', 'true']];

	const banner = document.createElement('div');
	banner.className = 'cookies';
	banner.setAttribute('role', 'region');
	banner.setAttribute('aria-label', 'Cookie choices');
	banner.innerHTML = `<p class="p-p">${words} <a href="/usage/#cookieP" target="_blank">Read the cookie policy</a></p>
		<div class="cookie-buttons"></div>`;

	// leave room at the end of the page, so the banner never hides the last lines of the footer
	const makeRoom = () => { document.body.style.paddingBottom = banner.offsetHeight + 'px'; };

	buttons.forEach(([label, value]) => {
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'btn-cookie';
		button.textContent = label;
		button.addEventListener('click', () => {
			window.removeEventListener('resize', makeRoom);
			document.body.style.paddingBottom = '';
			banner.remove();
			saveChoice(value);
			if (value === 'yes') {
				window[`ga-disable-${GA_ID}`] = false;
				startAnalytics();
			}
			if (value === 'no') stopAnalytics();
		});
		banner.querySelector('.cookie-buttons').appendChild(button);
	});

	document.body.appendChild(banner);
	makeRoom();
	window.addEventListener('resize', makeRoom);
}
