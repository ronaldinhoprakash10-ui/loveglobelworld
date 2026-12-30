{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('lgw-' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('lgw-' + k, JSON.stringify(v)); } catch {} };
const main = $('main'), eur = n => '€' + n.toFixed(2), svc = id => SERVICES.find(s => s.id === id), dv = id => DIVISIONS.find(d => d.id === id);
const photo = (n, alt = '') => `<img src="img/${n}.jpg" alt="${esc(alt)}">`;
const waLink = t => `https://wa.me/${BIZ.wa}?text=${encodeURIComponent(t)}`;
const tel = 'tel:' + BIZ.phone.replace(/ /g, '');
const colours = d => `style="--bg:${d.bg};--fg:${d.fg}"`;
let cart = load('cart', []), design = load('design', { p: 'tee', c: 1, size: 'M', text: 'Lisbon, with love' });

/* ---------- drawn products ---------- */
function product(id, col, text) {
  const dark = !['#ffffff', '#ffc52e'].includes(col), ink = dark ? '#fff' : '#2a1420', ln = 'stroke="#2a142044" stroke-width="2.500" stroke-linejoin="round"';
  const words = (text || '').trim().split(/\s+/).filter(Boolean), lines = [];
  for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 11) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); }
  const area = { tee: [150, 150, 112], hoodie: [150, 148, 104], tote: [150, 190, 130], mug: [128, 158, 116], poster: [150, 150, 158] }[id];
  const long = Math.max(4, ...lines.map(l => l.length)), fs = Math.min(area[2] / long / .54, 118 / Math.max(1, lines.length), 40);
  const fill = id === 'tote' && !dark && col === '#ffffff' ? '#fff8ea' : col;
  const t = lines.map((l, i) => `<text x="${area[0]}" y="${area[1] + (i - (lines.length - 1) / 2) * fs * 1.05 + fs * .34}" font-size="${fs}" font-family="Gabarito,sans-serif" font-weight="800" text-anchor="middle" fill="${ink}">${esc(l)}</text>`).join('');
  const shape = {
    tee: `<path d="M98 42 48 66 14 128l42 24 22-28v146h144V124l22 28 42-24-34-62-50-24q-52 34-104 0Z" fill="${fill}" ${ln}/><path d="M98 42q52 34 104 0l-9-5q-43 24-86 0Z" fill="#0002"/><path d="M78 124v146h16V96ZM222 124v146h-16V96Z" fill="#0000000f"/>`,
    hoodie: `<path d="M102 60 56 82 22 238l36 10 22-88v114h140V160l22 88 36-10L244 82l-46-22Z" fill="${fill}" ${ln}/><path d="M98 64q2-46 52-46t52 46q-52 46-104 0Z" fill="${fill}" ${ln}/><path d="M114 62q4-28 36-28t36 28q-36 28-72 0Z" fill="#0003"/><path d="M104 216h92l14 44H90Z" fill="#00000012" ${ln}/>`,
    tote: `<path d="M106 104V68q0-38 44-38t44 38v36" fill="none" stroke="${fill}" stroke-width="13"/><path d="M106 104V68q0-38 44-38t44 38v36" fill="none" stroke="#2a142033" stroke-width="2"/><path d="M62 98h176l10 180H52Z" fill="${fill}" ${ln}/><path d="M62 98h176l1 14H61Z" fill="#00000014"/>`,
    mug: `<path d="M196 112h22q44 0 44 46t-44 46h-22v-20h20q24 0 24-26t-24-26h-20Z" fill="${fill}" ${ln}/><path d="M56 78h144v156q0 22-22 22H78q-22 0-22-22Z" fill="${fill}" ${ln}/><ellipse cx="128" cy="78" rx="72" ry="13" fill="#5a3324" ${ln}/><path d="M66 100h12v130H66Z" fill="#ffffff55"/>`,
    poster: `<path d="M56 26h188v248H56Z" fill="${fill}" ${ln}/><path d="M68 38h164v224H68Z" fill="none" stroke="${ink}" stroke-width="2"/><path d="M140 222q-12-12 0-17 7-2 10 5 3-7 10-5 12 5 0 17l-10 9Z" fill="${ink}"/>`
  }[id];
  return `<svg viewBox="0 0 300 300" role="img" aria-label="${esc(PRODUCTS.find(p => p.id === id).name)} preview">${shape}${t}</svg>`;
}
const ticket = `<svg viewBox="0 0 520 260" role="img" aria-label="A giveaway ticket"><g transform="rotate(-5 260 130)"><path d="M40 46h440v56a28 28 0 0 0 0 56v56H40v-56a28 28 0 0 0 0-56Z" fill="#ffc52e"/><path d="M356 46v168" stroke="#2a1420" stroke-width="3" stroke-dasharray="4 10"/><path d="M420 172c-38-28-48-44-36-58 12-12 30-6 36 8 6-14 24-20 36-8 12 14 2 30-36 58Z" fill="#c81f3c"/><g fill="#2a1420" font-family="Gabarito,sans-serif" font-weight="800"><text x="86" y="124" font-size="40">Win a ride,</text><text x="86" y="170" font-size="40">a tour, a treat</text></g></g></svg>`;
const art = s => s === 'giveaways' ? `<div class="ph art">${ticket.replace('<svg', '<svg style="max-width:86%;width:86%;height:auto"')}</div>` : `<div class="ph art pic">${product('tee', '#c81f3c', 'Lisbon, with love')}${product('mug', '#ffc52e', 'Bom dia')}</div>`;
const pic = s => s.img ? `<div class="ph">${photo(s.img, s.name)}</div>` : art(s.id);

/* ---------- shared blocks ---------- */
const finder = () => `<div class="finder">${DIVISIONS.map(d => `<section class="div" ${colours(d)}><a class="pic ${d.img ? '' : 'art'}" href="#${d.id}" tabindex="-1" aria-hidden="true">${d.img ? photo(d.img === 'truck' ? 'wedding' : d.img) : product('tee', '#c81f3c', 'Lisbon, with love') + product('mug', '#ffc52e', 'Bom dia')}</a><div><h3><a href="#${d.id}">${d.name}</a></h3><ul>${SERVICES.filter(s => s.div === d.id).map(s => `<li><a href="#${s.id}">${s.name}</a></li>`).join('')}</ul></div></section>`).join('')}</div>`;
const lead = (t, p, d, extra = '', model = '') => `<section class="lead ${model ? 'with3d' : ''}" ${d ? colours(d) : ''}><div class="stack">${extra}<h1>${t}</h1><p>${p}</p></div>${model ? `<div class="spot" data-model="${model}"></div>` : ''}</section>`;
const postCards = () => `<div class="posts">${POSTS.map(p => `<a href="#${p.id}">${photo(p.img)}<h3>${p.title}</h3><p>${p.sum}</p></a>`).join('')}</div>`;
const callBand = () => `<section class="band dark call"><div class="stack"><h2>Prefer to talk it through?</h2><p>Call or send a WhatsApp message. You can also visit us at ${BIZ.address}.</p></div><div class="stack"><a class="big" href="${tel}">${BIZ.phone}</a><div class="row"><a class="btn yel" href="${waLink('Hello Love Global World, I would like some help with ')}" target="_blank" rel="noopener">WhatsApp us</a><a class="btn out" href="#contact">Contact details</a></div></div></section>`;

function bookForm(id) {
  const s = svc(id), dr = load('draft', {}), v = k => esc(dr[k] || '');
  const field = (l, t, k, req = '') => `<label for="b-${k}">${l}<input id="b-${k}" name="${k}" type="${t}" value="${v(k)}" ${t === 'number' ? 'min="1" inputmode="numeric"' : ''} ${req}></label>`;
  const today = new Date(), min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  return `<form id="book-form" data-s="${id || ''}" novalidate><h2>${s ? 'Book or ask for a price' : 'Tell us what you need'}</h2>
  <label class="wide" for="b-service">Service<select id="b-service" name="service">${s ? '' : '<option value="">Choose a service</option>'}${DIVISIONS.map(d => `<optgroup label="${d.name}">${SERVICES.filter(x => x.div === d.id).map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${x.name}</option>`).join('')}</optgroup>`).join('')}</select></label>
  ${s && s.d ? field('Date', 'date', 'date').replace('<input', `<input min="${min}"`) : ''}${s ? s.f.map(([l, t], i) => field(l, t, s.id + i)).join('') : ''}
  ${field('Your name', 'text', 'name', 'required autocomplete="name"')}${field('Phone or WhatsApp', 'tel', 'phone', 'required autocomplete="tel"')}
  <label class="wide" for="b-notes">Anything else we should know<textarea id="b-notes" name="notes">${v('notes')}</textarea></label>
  <p class="err" role="alert" hidden></p><div class="wide row"><button class="btn">Prepare my request</button></div><p class="note">You check the message first, then send it by WhatsApp or email. Nothing is booked or charged until we confirm.</p></form>`;
}

const day = new Date(), iso = [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
const offers = kind => { const l = NOW.filter(n => (!n.until || n.until >= iso) && (!kind || n.kind === kind)); return l.length ? `<div class="now">${l.map(n => `<article><span class="kind">${n.kind}</span><div><h3>${n.title}</h3><p>${n.text}</p></div><div class="row"><a href="${n.link}" target="_blank" rel="noopener">See the video</a><a class="btn" href="${waLink(`Hello Love Global World, is this still available: ${n.title}?`)}" target="_blank" rel="noopener">Ask about it</a></div></article>`).join('')}</div>` : '<p>Nothing is listed today. Message us to hear about new offers first.</p>'; };
const packs = () => `<section class="band tint"><div class="head"><div class="stack"><h2>Different cultures, one beautiful celebration</h2><p>Pick one station or build a whole evening from all four groups.</p></div></div><div class="packs">${PACKS.map(p => `<div style="--bg:${p[4]}"><h3>${p[0]}</h3><p>${p[1]}</p><strong>${p[2]}</strong><p>${p[3]}</p></div>`).join('')}</div><p class="note" style="margin-top:16px">Ranges from our event price list. Your price depends on the date, place and number of guests.</p></section>`;

/* ---------- pages ---------- */
const pages = {
  home: () => `<section class="hero world"><div class="stack"><h1>Events, visas, travel and business help from one team in Lisbon</h1><p>Plan a wedding, move your family, open a company or book a tour. Choose what you need and we take it from there.</p><div class="row"><a class="btn" href="#book">Book a service</a><a class="btn out" href="${waLink('Hello Love Global World, I would like some help with ')}" target="_blank" rel="noopener">WhatsApp us</a></div></div><figure id="world">${DIVISIONS.map(d => `<a class="tag" href="#${d.id}" style="--bg:${d.bg};--fg:${d.fg}">${d.name}</a>`).join('')}<noscript></noscript></figure></section>
  <section class="band"><div class="head"><h2>What do you need?</h2></div>${finder()}</section>
  <section class="band tint"><div class="head"><div class="stack"><h2>Available now</h2><p>Offers and calls from our social pages. Ask first, because they move quickly.</p></div><a href="${BIZ.social.Instagram}" target="_blank" rel="noopener">Follow on Instagram</a></div>${offers()}</section>
  <section class="split"><figure>${photo('bar', 'A mobile bar at a garden party')}</figure><div class="stack"><h2>Hire the food truck and mobile bar</h2><p>For weddings, company parties, launches and street events. We agree the menu, drive in, serve your guests and clear away.</p><a class="btn" href="#food-truck">Check your date</a></div></section>
  <section class="band"><div class="head"><h2>How booking works</h2></div><ol class="steps"><li><h3>Tell us what you need</h3><p>Pick a service and answer a few questions. It takes about a minute.</p></li><li><h3>Get a clear price</h3><p>We reply with what is included, what it costs and any questions.</p></li><li><h3>Say yes</h3><p>We confirm the date and stay your contact until the job is done.</p></li></ol></section>
  <section class="hero blue"><div class="stack"><h2>Meet Love</h2><p>Love is a dancer, choreographer and organiser who has been teaching and performing since 2014, first in Gujarat and now in Lisbon. Message us and you reach him.</p><a class="btn yel" href="#about">Read his story</a></div><figure>${photo('love', 'Love in embroidered festival clothes at a garba celebration')}</figure></section>
  <section class="band pink maker"><div class="stage" id="demo">${product('tee', '#c81f3c', 'Lisbon, with love')}</div><div class="stack"><h2>Print your own words on a shirt, bag or mug</h2><p>Type a message, choose a colour and see it straight away. Order one as a gift or many for a team.</p><a class="btn" href="#shop">Design yours</a></div></section>
  <section class="band"><div class="head"><h2>Useful before you book</h2><a href="#blog">All articles</a></div>${postCards()}</section>${callBand()}`,
  services: () => lead('Fifteen services in five groups', 'Start with the group that fits. Each service has its own page with what is included and a booking form.', null, '', 'services') + `<section class="band">${finder()}</section>` + callBand(),
  book: () => lead('Book a service', 'Choose the service and we ask only what we need to give you a price.', null, '', 'book') + `<section class="band detail"><div>${bookForm(null)}</div><div class="stack"><h2>What happens next</h2><ul class="inc"><li>You send the request by WhatsApp or email</li><li>We reply with availability and a price</li><li>Your booking is fixed once we confirm it</li></ul><p>In a hurry? Call <a href="${tel}">${BIZ.phone}</a>.</p></div></section>`,
  shop: () => `<section class="band pink"><div class="head"><div class="stack"><h1>Design it, then order it</h1><p>Pick a product, choose a colour and type your words.</p></div></div><div class="maker"><div class="stage" id="stage"></div><form id="maker"></form></div></section>
  <section class="band"><div class="head"><h2>Choose a product to start</h2></div><div class="prods">${PRODUCTS.map((p, i) => `<button data-prod="${p.id}">${product(p.id, COLOURS[[1, 3, 0, 2, 4][i]][1], ['Lisboa', 'Dream team', 'Saudade', 'Bom dia', 'Love goes global'][i])}<span>${p.name}, ${eur(p.price)}</span></button>`).join('')}</div><p class="note" style="margin-top:18px">Prices shown are examples until the final price list is set. For logos and large orders, <a href="#print-on-demand">ask for a quote</a>.</p></section>
  <section class="band dark win"><div>${ticket}</div><div class="stack"><h2>Giveaways</h2><p>Products, services, event tickets and rides. No giveaway is open today. Leave your details to hear when the next one starts.</p><a class="btn yel" href="#giveaways">Tell me about the next one</a></div></section>`,
  gallery: () => lead('Gallery', 'A look at each side of the work, from dance floors to doorsteps.') + `<section class="band"><div class="picks" id="gal-f" style="margin-bottom:24px"><button data-g="" aria-pressed="true">All</button>${DIVISIONS.filter(d => GALLERY.some(g => g[2] === d.id)).map(d => `<button data-g="${d.id}" aria-pressed="false">${d.name}</button>`).join('')}</div><div id="gal" class="gal"></div><p class="note" style="margin-top:20px">These are generated stand-in pictures, to be replaced with photographs of our own events, vehicles and team.</p></section>`,
  blog: () => lead('Blog', 'Short, practical reading before you plan, travel or start a company.') + `<section class="band">${postCards()}</section>` + callBand(),
  about: () => `<section class="hero blue"><div class="stack"><h1>From a dance academy in Gujarat to one address in Lisbon</h1><p>Love Global World connects people, business and opportunities. It is led by Love, a dancer and entrepreneur from Ahmedabad who now lives in Lisbon.</p><a class="btn yel" href="${waLink('Hello Love, ')}" target="_blank" rel="noopener">Message Love</a></div><figure>${photo('love', 'Love in embroidered festival clothes at a garba celebration')}</figure></section>
  <section class="band detail"><div class="stack"><h2>Dance came first</h2><p>Love founded Natraj International Creative Education in Gujarat in 2014, teaching dance, music, yoga and art. In 2019 he represented India at the World Dance Congress in Athens. Today the dance work continues as Natraj Performing Arts and Events.</p><p>In Portugal he teaches Bollywood at Oeiras Dance Academy and performs garba during Navratri. In October 2026 he joined the Gujarati communities of Berlin and Hamburg for their celebrations.</p><h2>One place for the rest</h2><p>Love Global World adds visas, business, travel, transport and staffing to the events. From the office in Arroios, Love also promotes restaurants and salons for sale, jobs and film castings on his social pages.</p></div><div class="stack"><h2>Watch</h2><ul class="watch"><li><a href="https://www.youtube.com/watch?v=09W3FcB5xZc" target="_blank" rel="noopener">Shiv Tandav Stotram</a><span>More than 760,000 views on YouTube</span></li><li><a href="https://www.youtube.com/watch?v=UG3dhj6X06Q" target="_blank" rel="noopener">Ganesh Vandana in Athens</a><span>World Dance Congress, 2019</span></li><li><a href="https://www.youtube.com/watch?v=kfb4wYTeTT4" target="_blank" rel="noopener">Yoga dance in Lisbon</a><span>International Yoga Day, 2023</span></li><li><a href="https://www.instagram.com/reel/DfFgfzGteBp/" target="_blank" rel="noopener">Garba with Berlin Gujarati Samaj</a><span>Navratri, October 2026</span></li></ul><a class="btn" href="#weddings">Book a performance</a></div></section>` + callBand(),
  faq: () => lead('Questions people ask', 'If yours is missing, send it on WhatsApp.') + `<section class="band">${FAQS.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>` + callBand(),
  contact: () => lead('Contact us', 'Send the form, call, or come to the office in Arroios.') + `<section class="band detail"><div>${bookForm(null)}</div><div class="stack"><dl><div><dt>Phone and WhatsApp</dt><dd><a href="${tel}">${BIZ.phone}</a></dd></div><div><dt>Email</dt><dd><a href="mailto:${BIZ.email}" style="overflow-wrap:anywhere">${BIZ.email}</a></dd></div><div><dt>Office</dt><dd>${BIZ.address}</dd></div></dl><div class="row"><a class="btn" href="${BIZ.map}" target="_blank" rel="noopener">Open in Google Maps</a><a class="btn out" href="${waLink('Hello Love Global World, ')}" target="_blank" rel="noopener">WhatsApp us</a></div></div></section>`,
  cart: () => lead('Your cart', cart.length ? 'Check your designs, then send us the order.' : 'Nothing here yet.') + `<section class="band"><div class="detail"><div class="lines" id="lines"></div><div id="checkout"></div></div></section>`,
  requests: () => { const r = load('requests', []); return lead('Your requests', 'Requests you prepared on this device. Open one to send it again.') + `<section class="band">${r.length ? r.map((x, i) => `<div class="line" style="grid-template-columns:minmax(0,1fr) auto"><div><strong>${esc(x.title)}</strong><br><span class="note">Prepared ${esc(x.when)}</span></div><button data-req="${i}">Open</button></div>`).join('') : '<div class="stack"><p>You have not prepared a request yet.</p><a class="btn" href="#book">Book a service</a></div>'}</section>`; }
};
const divPage = d => lead(d.name, d.intro, d, '<a class="crumb" href="#services">All services</a>', d.id) + `<section class="band svc">${SERVICES.filter(s => s.div === d.id).map(s => `<article>${pic(s)}<div class="stack"><h2>${s.name}</h2><p>${s.short} ${s.text}</p><div class="row"><a class="btn" href="#${s.id}">Details and booking</a>${s.id === 'print-on-demand' ? '<a class="btn out" href="#shop">Design in the shop</a>' : ''}</div></div></article>`).join('')}</section>` + callBand();
const svcPage = s => { const d = dv(s.div), o = SERVICES.filter(x => x.div === s.div && x !== s); return lead(s.name, s.short, d, `<a class="crumb" href="#${d.id}">${d.name}</a>`, s.id) + `<section class="band detail"><div class="stack">${pic(s)}<p>${s.text}</p><h2>What we can do</h2><ul class="inc">${s.inc.map(x => `<li>${x}</li>`).join('')}</ul><p>Goes well with ${o.map(x => `<a href="#${x.id}">${x.name.toLowerCase()}</a>`).join(' and ')}.</p></div><div>${bookForm(s.id)}</div></section>` + (s.packs ? packs() : '') + (s.id === 'consultancy' ? `<section class="band tint"><div class="head"><h2>Businesses for sale now</h2></div>${offers('Business')}</section>` : s.id === 'food-fleet' ? `<section class="band tint"><div class="head"><h2>Available now</h2></div>${offers('Scooter')}</section>` : ''); };
const postPage = p => `<article class="band post"><a class="crumb" href="#blog">All articles</a><h1>${p.title}</h1>${photo(p.img)}${p.body.map(x => `<p>${x}</p>`).join('')}<a class="btn" style="justify-self:start" href="#${p.link}">${svc(p.link).name}</a></article>` + callBand();

/* ---------- shop ---------- */
let stage3d = null;
function show() { // the product on the shop page: 3D where the browser can, drawn otherwise
  const d = { id: design.p, colour: COLOURS[design.c][1], text: design.text };
  if (stage3d) { stage3d.last = d; stage3d.set(d); return; }
  $('#stage').innerHTML = product(d.id, d.colour, d.text);
  if (window.Scenes3D) { $('#stage').innerHTML = ''; stage3d = Scenes.shop($('#stage'), d); if (stage3d) stage3d.last = d; else $('#stage').innerHTML = product(d.id, d.colour, d.text); }
}
function drawMaker() {
  const p = PRODUCTS.find(x => x.id === design.p) || PRODUCTS[0]; if (!p.sizes.includes(design.size)) design.size = p.sizes[0];
  const b = (k, v, l, on, x = '') => `<button type="button" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}" ${x}>${l}</button>`;
  show();
  $('#maker').innerHTML = `<fieldset class="picks wide"><legend>Product</legend>${PRODUCTS.map(x => b('p', x.id, x.name, x === p)).join('')}</fieldset><fieldset class="picks wide"><legend>Colour: ${COLOURS[design.c][0]}</legend>${COLOURS.map((c, i) => b('c', i, '', i === design.c, `class="sw" style="--c:${c[1]}" aria-label="${c[0]}"`)).join('')}</fieldset><label class="wide" for="m-text">Your words<input id="m-text" maxlength="40" value="${esc(design.text)}"></label><fieldset class="picks wide"><legend>Size</legend>${p.sizes.map(x => b('size', x, x, x === design.size)).join('')}</fieldset><div class="wide row" style="justify-content:space-between"><span class="price">${eur(p.price)}</span><button class="btn">Add to cart</button></div><p class="note" id="added" role="status"></p>`;
  save('design', design);
}
function count() { $('#cart-n').textContent = cart.reduce((n, i) => n + i.n, 0); save('cart', cart); }
function drawCart() {
  $('#lines').innerHTML = cart.map((i, k) => { const p = PRODUCTS.find(x => x.id === i.p); return `<div class="line">${product(i.p, COLOURS[i.c][1], i.text)}<div><strong>${p.name}, ${COLOURS[i.c][0].toLowerCase()}, ${i.size}</strong><br>${i.text ? '“' + esc(i.text) + '”' : 'No text'}<br>${eur(p.price * i.n)}</div><div class="qty"><button data-q="-1" data-i="${k}" aria-label="One fewer">−</button><b>${i.n}</b><button data-q="1" data-i="${k}" aria-label="One more">+</button></div></div>`; }).join('') || '<div class="stack"><p>Design a shirt, bag, mug or poster and it will wait for you here.</p><a class="btn" href="#shop">Go to the shop</a></div>';
  const t = cart.reduce((n, i) => n + i.n * PRODUCTS.find(x => x.id === i.p).price, 0), dr = load('draft', {});
  $('#checkout').innerHTML = cart.length ? `<form id="order" novalidate><h2>Order request</h2><div class="total wide"><span>Total</span><span>${eur(t)}</span></div><label for="o-name">Your name<input id="o-name" name="name" required autocomplete="name" value="${esc(dr.name || '')}"></label><label for="o-phone">Phone or WhatsApp<input id="o-phone" name="phone" type="tel" required autocomplete="tel" value="${esc(dr.phone || '')}"></label><label class="wide" for="o-how">Collection or delivery<select id="o-how" name="how"><option>Collect in Arroios</option><option>Deliver to me</option></select></label><p class="err" role="alert" hidden></p><button class="btn wide">Prepare my order</button><p class="note">Example prices, before delivery. We confirm the total and how to pay before printing. No card details are taken here.</p></form>` : '';
}
function drawGal(f) { const r = GALLERY.filter(g => !f || g[2] === f), el = $('#gal'); el.className = f ? 'gal few' : 'gal'; el.innerHTML = r.map(g => `<figure><div class="im">${photo(g[0], g[1])}</div><figcaption>${g[1]}</figcaption></figure>`).join(''); $$('#gal-f button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === (f || ''))); }

/* ---------- sending ---------- */
function review(title, text, keep = true) {
  if (keep) { const r = load('requests', []); r.unshift({ title, text, when: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }); save('requests', r.slice(0, 20)); }
  $('#send-body').innerHTML = `<h2>Ready to send</h2><p>Check the message, then choose how to send it to us.</p><pre>${esc(text)}</pre><div class="row"><a class="btn wa" href="${esc(waLink(text))}" target="_blank" rel="noopener">Open in WhatsApp</a><a class="btn out" href="mailto:${BIZ.email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}">Email it</a><button class="btn out" id="copy">Copy</button></div><p class="note">Or send it yourself to ${BIZ.phone} or ${BIZ.email}. A copy stays in <a href="#requests">your requests</a> on this device.</p><button class="plain" id="send-x" style="justify-self:start">Go back</button>`;
  $('#send').showModal(); $('#copy').onclick = async e => { try { await navigator.clipboard.writeText(text); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Select the text above'; } };
}
function valid(f) {
  const e = $('.err', f), sv = f.elements.service, bad = sv && !sv.value ? [sv, 'Choose a service first.'] : !f.elements.name.value.trim() ? [f.elements.name, 'Add your name so we know who to answer.'] : f.elements.phone.value.replace(/\D/g, '').length < 7 ? [f.elements.phone, 'Add a phone number we can reach you on.'] : null;
  e.hidden = !bad; if (bad) { e.textContent = bad[1]; bad[0].focus(); } return !bad;
}

/* ---------- quick help ---------- */
function help(step, id) {
  const b = $('#help-body'); let h;
  if (step === 'div') { const d = dv(id); h = `<p>${d.line}. Which one?</p>${SERVICES.filter(s => s.div === id).map(s => `<button data-h="svc" data-id="${s.id}">${s.name}</button>`).join('')}<button data-h="">Back</button>`; }
  else if (step === 'svc') { const s = svc(id); h = `<p><strong>${s.name}.</strong> ${s.short}</p><a class="opt go" href="${waLink(`Hello Love Global World, I have a question about ${s.name.toLowerCase()}: `)}" target="_blank" rel="noopener">Ask a person on WhatsApp</a><a class="opt" href="#${s.id}">See details and book</a><button data-h="div" data-id="${s.div}">Back</button>`; }
  else h = `<p>Hello. What can we help with? Choose one, or go straight to a person.</p>${DIVISIONS.map(d => `<button data-h="div" data-id="${d.id}">${d.name}</button>`).join('')}<a class="opt go" href="${waLink('Hello Love Global World, ')}" target="_blank" rel="noopener">Message ${BIZ.phone}</a>`;
  b.innerHTML = h;
}
function toggleHelp(on) { $('#help').hidden = !on; $('#help-btn').setAttribute('aria-expanded', on); if (on) help(); }

/* ---------- router and events ---------- */
let first = true;
function route() {
  const id = location.hash.slice(1); if (id === 'main-content') return;
  const s = svc(id), d = dv(id), p = POSTS.find(x => x.id === id), key = pages[id] ? id : 'home';
  main.innerHTML = s ? svcPage(s) : d ? divPage(d) : p ? postPage(p) : pages[key]();
  Scenes.clear(); stage3d = null; window.Scenes3D = Scenes.ready();
  main.classList.remove('enter'); if (!Scenes.still()) { void main.offsetWidth; main.classList.add('enter'); }
  if (Scenes3D) {
    if ($('#world')) Scenes.home($('#world'), $$('#world .tag'));
    $$('.spot').forEach(e => Scenes.stage(e, e.dataset.model));
    if ($('#demo')) { $('#demo').innerHTML = ''; Scenes.shop($('#demo'), { id: 'tee', colour: '#c81f3c', text: 'Lisbon, with love' }); }
  } else { $$('.spot').forEach(e => e.remove()); if ($('#world')) $('#world').innerHTML = photo('truck', 'A red food truck serving guests on a Lisbon terrace at sunset'); }
  if (id === 'shop') drawMaker(); if (id === 'cart') drawCart(); if (id === 'gallery') drawGal();
  const at = s || d ? 'services' : p ? 'blog' : key; $$('#nav a').forEach(a => a.hash === '#' + at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const h = $('h1', main); document.title = key === 'home' && !s && !d && !p ? 'Love Global World' : h.textContent + ' | Love Global World';
  $('#nav').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', false); toggleHelp(false); if ($('#send').open) $('#send').close();
  scrollTo(0, 0); if (!first) main.focus({ preventScroll: true }); first = false;
}
$('#foot').innerHTML = `<div class="cols">${DIVISIONS.map(d => `<div><h3>${d.name}</h3>${SERVICES.filter(s => s.div === d.id).map(s => `<a href="#${s.id}">${s.name}</a>`).join('')}</div>`).join('')}<div><h3>Follow us</h3>${Object.entries(BIZ.social).map(([n, u]) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>` : '').join('')}</div></div><div class="fine"><img src="img/logo-full.png" alt="Love Global World. Connecting people, business and opportunities worldwide." width="150" height="117"><p>Love Global World, ${BIZ.address}</p><a href="${tel}">${BIZ.phone}</a><a href="mailto:${BIZ.email}">${BIZ.email}</a><a href="#requests">Your requests</a><a href="#faq">FAQ</a><button id="motion"></button><p>Preview version. Apart from the portrait of Love, photographs are generated stand-ins. Shop prices are examples.</p></div>`;

addEventListener('hashchange', route);
addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const x = t.dataset;
  if (t.id === 'skip') { e.preventDefault(); main.focus(); }
  else if (t.id === 'menu-btn') { const o = $('#nav').classList.toggle('open'); t.setAttribute('aria-expanded', o); }
  else if (t.id === 'help-btn') toggleHelp($('#help').hidden);
  else if (t.id === 'help-x') { toggleHelp(false); $('#help-btn').focus(); }
  else if (t.id === 'send-x') $('#send').close();
  else if ('h' in x) help(x.h, x.id);
  else if (x.prod) { design.p = x.prod; drawMaker(); scrollTo({ top: 0 }); }
  else if (x.k) { design[x.k] = x.k === 'c' ? +x.v : x.v; drawMaker(); $(`[data-k="${x.k}"][data-v="${CSS.escape(x.v)}"]`)?.focus(); }
  else if (x.q) { const i = +x.i; cart[i].n += +x.q; if (cart[i].n < 1) cart.splice(i, 1); count(); drawCart(); }
  else if ('g' in x) drawGal(x.g);
  else if (x.req) { const r = load('requests', [])[+x.req]; review(r.title, r.text, false); }
});
addEventListener('input', e => {
  if (e.target.id === 'm-text') { design.text = e.target.value; show(); save('design', design); }
  else if (e.target.closest('#book-form,#order') && e.target.name && e.target.name !== 'service') { const d = load('draft', {}); d[e.target.name] = e.target.value; save('draft', d); }
});
addEventListener('change', e => { if (e.target.id === 'b-service') { const f = e.target.closest('form'), w = f.parentElement; w.innerHTML = bookForm(e.target.value || null); $('#b-service').focus(); } });
addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'maker') { const same = cart.find(i => i.p === design.p && i.c === design.c && i.size === design.size && i.text === design.text); if (same) same.n++; else cart.push({ ...design, n: 1 }); count(); $('#added').innerHTML = 'Added. <a href="#cart">Go to your cart</a>'; return; }
  if (!valid(f)) return; const v = n => f.elements[n]?.value.trim() || '';
  if (f.id === 'order') review('Shop order request', [`Hello Love Global World, I would like to order:`, ...cart.map(i => { const p = PRODUCTS.find(x => x.id === i.p); return `${i.n} x ${p.name}, ${COLOURS[i.c][0]}, ${i.size}${i.text ? `, text "${i.text}"` : ''}`; }), v('how'), `Name: ${v('name')}`, `Phone: ${v('phone')}`].join('\n'));
  else { const s = svc(v('service')), day = v('date'); review(s.name, [`Hello Love Global World, I would like to ask about ${s.name.toLowerCase()}.`, day && 'Date: ' + new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), ...s.f.map(([l], i) => v(s.id + i) && `${l.replace(/\?$/, '')}: ${v(s.id + i)}`), `Name: ${v('name')}`, `Phone: ${v('phone')}`, v('notes') && 'Notes: ' + v('notes')].filter(Boolean).join('\n')); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#help').hidden) { toggleHelp(false); $('#help-btn').focus(); } });
// cards lean towards the pointer
const LEAN = '.div,.posts a,.packs>div,.prods button,.svc .ph,.gal .im,.detail .ph';
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || Scenes.still()) return; const t = e.target.closest?.(LEAN);
  $$('.lean').forEach(x => { if (x !== t) { x.classList.remove('lean'); x.style.removeProperty('--rx'); x.style.removeProperty('--ry'); } });
  if (t) { const r = t.getBoundingClientRect(); t.classList.add('lean'); t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg'); t.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 9 + 'deg'); }
}, { passive: true });
const motion = $('#motion'), label = () => { motion.textContent = Scenes.paused ? 'Play motion' : 'Pause motion'; };
motion.onclick = () => { Scenes.pause(!Scenes.paused); label(); }; document.documentElement.classList.toggle('still', Scenes.paused); label();
count(); route();
}
