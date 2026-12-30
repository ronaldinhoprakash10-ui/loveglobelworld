// All the content of the site. Edit words, prices, services and posts here.
const BIZ = {
  phone: '+351 920 143 242', wa: '351920143242', email: 'loveglobalworld@gmail.com',
  address: 'Rua Pascoal de Melo 3, Arroios, Lisbon',
  map: 'https://www.google.com/maps/search/?api=1&query=Rua+Pascoal+de+Melo+3+Lisboa',
  // Add a profile address between the quotes and it appears in the footer.
  social: {
    Instagram: 'https://www.instagram.com/loveglobalworld/', TikTok: 'https://www.tiktok.com/@loveglobalworld',
    YouTube: 'https://www.youtube.com/@LoveGlobalWorld', 'Dance on Instagram': 'https://www.instagram.com/artistlove.indiawalas/',
    'Dance on YouTube': 'https://www.youtube.com/@NatrajPerformingArtsEvents', 'Dance on TikTok': 'https://www.tiktok.com/@natraj.performing.events',
    Facebook: 'https://www.facebook.com/profile.php?id=100077338519455', 'Dance on Facebook': 'https://www.facebook.com/profile.php?id=100090607873696',
    LinkedIn: '', X: '' }
};

const DIVISIONS = [
  { id: 'celebrate', name: 'Celebrate', line: 'Weddings, dance, food and drink', img: 'truck', bg: '#c81f3c', fg: '#fff',
    intro: 'Plan the party and feed the guests with one team. Book the whole evening, or only the truck, the bar or the dancers.' },
  { id: 'business', name: 'Visas and business', line: 'Relocation, companies, trade, people and promotion', img: 'family', bg: '#17703a', fg: '#fff',
    intro: 'Move to Portugal with your family, open or buy a company, start importing or exporting, find staff and get noticed.' },
  { id: 'explore', name: 'Explore', line: 'Trips, tours and vehicles', img: 'tour', bg: '#1552a8', fg: '#fff',
    intro: 'For visitors arriving in Portugal and for people here who want to get away. Take a trip, a tour, a vehicle, or all three together.' },
  { id: 'deliver', name: 'Deliver', line: 'Scooters, riders and parcels', img: 'riders', bg: '#f7941d', fg: '#2a1420',
    intro: 'Vehicles and riders for restaurants, and parcel runs for shops, offices and households.' },
  { id: 'print', name: 'Shop and win', line: 'Custom print and giveaways', img: '', bg: '#5b1648', fg: '#fff',
    intro: 'Put your own words on something useful, or enter a giveaway for products, services, tickets and rides.' }
];

// f: extra questions on the booking form, as [label, type]. d: 1 shows a date.
const SERVICES = [
  { id: 'weddings', div: 'celebrate', name: 'Dance and wedding events', img: 'wedding', short: 'Bollywood, garba and wedding stations for celebrations of any culture.', packs: 1,
    text: 'A wedding has many suppliers and one evening to get right. Tell us the date, the place and the mood, and we put together the performers, the set-up and the timing, then stay on hand while it happens.',
    inc: ['Bollywood, garba and folk performances', 'Choreography for couples, families and friends', 'Dance classes, in person or online', 'Food, henna, bangle and photo stations', 'Food truck or mobile bar added to the same booking'], f: [['Venue or area', 'text'], ['Number of guests', 'number']], d: 1 },
  { id: 'food-truck', div: 'celebrate', name: 'Food truck and mobile bar', img: 'bar', short: 'We drive in, serve your guests and clear away.',
    text: 'Bring the kitchen to a garden, a car park, an office courtyard or a beach-side venue. Choose the truck, the bar or both, and agree the menu with us before the day.',
    inc: ['Food truck for private and company events', 'Mobile bar with cocktails and soft drinks', 'A menu agreed with you in advance', 'Set-up, service and clearing away'], f: [['Event location', 'text'], ['Number of guests', 'number']], d: 1 },
  { id: 'restaurant', div: 'celebrate', name: 'Restaurant, café and bar', img: 'cafe', short: 'Tables, group meals and private evenings.',
    text: 'Reserve a table, bring a group, or ask about taking over the room for a birthday, a team dinner or a small reception.',
    inc: ['Table reservations', 'Group menus', 'Private hire', 'Catering from our kitchen'], f: [['Time', 'time'], ['Number of people', 'number']], d: 1 },
  { id: 'travel', div: 'explore', name: 'Travel agency', img: 'coast', short: 'Flights, stays and full itineraries.',
    text: 'Tell us where, when and roughly how much you want to spend. We come back with a trip you can say yes to, or change until you can.',
    inc: ['Flights and accommodation', 'Family visits and group travel', 'Itineraries across Portugal and abroad', 'Airport transfers'], f: [['Destination', 'text'], ['Number of travellers', 'number']], d: 1 },
  { id: 'tours', div: 'explore', name: 'Private tours', img: 'tour', short: 'With a guide, or with a plan you follow alone.',
    text: 'See Lisbon, Sintra, Cascais and beyond at your own pace. Take a guide for the stories, or let us arrange the route and transport and leave you to it.',
    inc: ['Private guided tours', 'Self-guided routes with transport', 'Half days, full days and longer', 'Pick-up from your hotel or home'], f: [['Guided or on your own?', 'text'], ['Number of people', 'number']], d: 1 },
  { id: 'rentals', div: 'explore', name: 'Vehicle rental', img: 'car', short: 'A vehicle for a day, a week or longer.',
    text: 'Send us your dates and what you need to carry, people or boxes, and we reply with the vehicles free on those days and the price.',
    inc: ['Cars for city and coast', 'Vans for moving and events', 'Daily, weekly and longer hire', 'Pick-up in Lisbon'], f: [['Return date', 'date'], ['Type of vehicle', 'text']], d: 1 },
  { id: 'visas', div: 'business', name: 'Visa consultancy and global relocation', img: 'family', short: 'Visa paperwork and a softer landing for the whole family.',
    text: 'Whether you are visiting Europe, joining work or moving to Portugal with your family, we help you understand which visa fits, gather the documents and settle in once you arrive. Decisions are always made by the authorities, and some cases need a lawyer.',
    inc: ['Tourist and business visas for Portugal and Europe', 'Schengen document checklists', 'Relocation with your family', 'Baby citizenship and card registration', 'Help in Portuguese, English and Gujarati'], f: [['Your nationality', 'text'], ['Visa or help needed', 'text'], ['How many people?', 'number']], d: 0 },
  { id: 'consultancy', div: 'business', name: 'Business consultancy', img: 'office', short: 'Company formation, purchases and sales.',
    text: 'Start a company in Portugal, buy one that already trades, or sell the one you have. We explain the steps in plain language, prepare the papers with the right professionals and keep things moving.',
    inc: ['Company formation in Portugal', 'Restaurants, cafés, bars and salons for sale or trespasse', 'Business plans and set-up', 'Support for owners living abroad'], f: [['What do you want to do?', 'text'], ['Country you live in', 'text']], d: 0 },
  { id: 'import-export', div: 'business', name: 'Import and export startups', img: 'trade', short: 'Help to start trading goods in and out of Portugal.',
    text: 'You have a product, a supplier or a buyer, and need the business around it. Tell us what you want to trade and between which countries. We help you set up the company, plan the first shipment and find the right professionals for customs and tax.',
    inc: ['Company set-up for importers and exporters', 'Planning a first shipment', 'Introductions to customs and transport professionals', 'Promotion for your product in Portugal'], f: [['What do you want to trade?', 'text'], ['From and to which countries?', 'text']], d: 0 },
  { id: 'staffing', div: 'business', name: 'Temporary staff', img: 'staff', short: 'Extra hands for events, kitchens and warehouses.',
    text: 'When a season, an event or a sick day leaves you short, tell us the role, the hours and the place. We propose people who can start when you need them.',
    inc: ['Hospitality and event staff', 'Drivers and couriers', 'Warehouse and general help', 'Single shifts or longer placements'], f: [['Role needed', 'text'], ['Number of people', 'number']], d: 1 },
  { id: 'social-media', div: 'business', name: 'Social media marketing', img: 'content', short: 'Content, campaigns and promotion.',
    text: 'We film, write and post for local businesses, and can run a promotion or giveaway alongside so there is a reason to follow you.',
    inc: ['Photo and short video', 'Monthly posting plans', 'Launch and event promotion', 'Giveaway campaigns'], f: [['Your business or page', 'text'], ['Which networks?', 'text']], d: 0 },
  { id: 'food-fleet', div: 'deliver', name: 'Food delivery fleet', img: 'riders', short: 'Scooters to rent, and riders for restaurants.',
    text: 'Rent a scooter for food delivery or private use, or ask our fleet, or frota, to cover deliveries for your restaurant. Tell us which side you are on and the area you cover.',
    inc: ['Scooter rental for food delivery or private use', 'Delivery cover for restaurants', 'Cover for busy evenings and weekends', 'Lisbon and nearby areas'], f: [['Restaurant or rider?', 'text'], ['Area', 'text']], d: 0 },
  { id: 'parcels', div: 'deliver', name: 'Parcel deliveries', img: 'parcel', short: 'Collected from you, handed to them.',
    text: 'One box across town or a regular round for your shop. Give us the two addresses and the size, and we confirm the price and collection time.',
    inc: ['Collection from home, shop or office', 'Deliveries in Lisbon and Cascais', 'Regular rounds for businesses', 'Larger items by van'], f: [['Collect from', 'text'], ['Deliver to', 'text']], d: 1 },
  { id: 'print-on-demand', div: 'print', name: 'Print on demand', img: '', short: 'T-shirts, hoodies, bags, mugs and posters, from one piece.',
    text: 'Design a single gift in the shop, or send us your logo for team shirts, event bags and branded mugs.',
    inc: ['One piece or a full team order', 'Your words, logo or artwork', 'Clothing, bags, mugs and posters', 'Collection in Arroios or delivery'], f: [['Product', 'text'], ['Quantity', 'number']], d: 0 },
  { id: 'giveaways', div: 'print', name: 'Giveaways', img: '', short: 'Win products, services, tickets and rides.',
    text: 'Each giveaway is announced here and on our social pages with its prize, closing date and rules. Leave your details and we will tell you when the next one opens.',
    inc: ['Products from the shop', 'Services from our divisions', 'Event tickets', 'Rides and tours'], f: [['What would you like to win?', 'text']], d: 0 }
];

// Price ranges from the Love Global event price list.
const PACKS = [['Taste', 'Food and drink stations', '€400 to €1,090', 'Paanwala, chaiwala, chaatwala and more', '#c81f3c'], ['Celebrate', 'Entertainment', '€340 to €1,040', 'Dancewala and live entertainment', '#a86400'], ['Tradition', 'Cultural experiences', '€340 to €750', 'Hennawala, bangle bar and more', '#17703a'], ['Capture', 'Photo and video', '€460 to €750', 'Photowala and video stations', '#5b2a91']];

// Current offers. Add new ones at the top and delete old ones. until: hides it after that day (YYYY-MM-DD).
const NOW = [
  { kind: 'Casting', title: 'Actors for a short film in Lisbon', text: 'Filming on Saturday 9 January 2027, 5 pm to midnight.', link: 'https://www.instagram.com/reel/DhOPaRVMBvt/', until: '2027-01-09' },
  { kind: 'Business', title: 'Bar and restaurant, Bairro Alto', text: 'Trespasse in the centre of Lisbon.', link: 'https://www.instagram.com/reel/DhIaV0vopVy/' },
  { kind: 'Business', title: 'Café and restaurant, Arroios', text: 'For sale, with a reasonable rent.', link: 'https://www.instagram.com/reel/Dg-rU2HMI1U/' },
  { kind: 'Scooter', title: 'Scooters to rent', text: 'For food delivery or private use, from Arroios.', link: 'https://www.instagram.com/reel/Dg8IKs9sWpG/' },
  { kind: 'Business', title: 'Restaurant, Parede in Cascais', text: 'Trespasse of a restaurant that is trading well.', link: 'https://www.instagram.com/reel/DgukPq4OmJU/' }
];

const COLOURS = [['White', '#ffffff'], ['Red', '#c81f3c'], ['Yellow', '#ffc52e'], ['Blue', '#1552a8'], ['Black', '#26181f']];
const PRODUCTS = [
  { id: 'tee', name: 'T-shirt', price: 18, sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { id: 'hoodie', name: 'Hoodie', price: 36, sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { id: 'tote', name: 'Tote bag', price: 14, sizes: ['One size'] },
  { id: 'mug', name: 'Mug', price: 12, sizes: ['330 ml'] },
  { id: 'poster', name: 'Poster', price: 16, sizes: ['A3', 'A2'] }
];

const GALLERY = [['truck', 'Food truck on a hilltop terrace', 'celebrate'], ['wedding', 'Wedding dance floor', 'celebrate'], ['tour', 'Walking tour in Alfama', 'explore'], ['bar', 'Mobile bar at a garden party', 'celebrate'], ['coast', 'Algarve coast', 'explore'], ['family', 'Family arriving in Lisbon', 'business'], ['office', 'Company formation meeting', 'business'], ['trade', 'Checking goods in an import warehouse', 'business'], ['car', 'Rental car near Cascais', 'explore'], ['riders', 'Delivery riders before a shift', 'deliver'], ['cafe', 'Café counter in the morning', 'celebrate'], ['parcel', 'Parcel handover', 'deliver'], ['staff', 'Event staff setting tables', 'business'], ['content', 'Filming a dish for social media', 'business']];

const POSTS = [
  { id: 'truck-or-bar', title: 'Food truck or mobile bar: which suits your wedding?', img: 'bar', link: 'food-truck', sum: 'It depends on what the venue already serves, and on when your guests will be hungry.',
    body: ['Start with the venue. If dinner is included, a second kitchen is rarely needed at seven in the evening. It is very welcome at midnight, when people have been dancing for three hours. A food truck works best as the late meal, or as the whole meal at a relaxed daytime wedding.', 'A mobile bar solves a different problem: queues. One fixed bar for a large party keeps guests waiting. A second bar near the dance floor or in the garden spreads them out and gives people somewhere to gather during the photographs.', 'Before you book either, ask the venue four things: can a vehicle reach the spot, is there power, is outside catering allowed, and when must everything be gone? Send us the answers with your date and we can tell you quickly what will fit.'] },
  { id: 'opening-a-company', title: 'Opening a company in Portugal: what to decide first', img: 'office', link: 'consultancy', sum: 'Five decisions that make the first meeting shorter and cheaper.',
    body: ['Most delays come from decisions, not from forms. Settle these before you sit down with anyone.', 'Who owns it, and in what shares? One owner and several owners lead to different company types. What exactly will it do? The activity you register affects licences, tax and insurance, and some activities need permission before you start. Where will it be based? You need a registered address in Portugal.', 'Then the practical pair: who will sign for the company, and who will keep the accounts? If you live abroad, both answers matter more, because someone here has to receive letters and meet deadlines.', 'Bring your identification, your Portuguese tax number if you have one, and a one-page description of the business. We will go through the rest together.'] },
  { id: 'first-day-in-lisbon', title: 'A first day in Lisbon, with a guide or without', img: 'tour', link: 'tours', sum: 'How to choose, and a route that works either way.',
    body: ['Take a guide if this is your only day, if you are travelling with older relatives, or if you like to know why a building looks the way it does. Go on your own if you like to stop often and hate being hurried.', 'A route for both: begin early in Alfama, before the lanes fill. Walk up to a viewpoint while it is cool, come down through Baixa for lunch, and take the river to Belém in the afternoon. Finish in the west, because that is where the sun goes down.', 'Wear shoes with grip. The pavements are polished stone and the hills are real. If anyone in your group finds steps difficult, tell us first and we will plan the route around a vehicle.'] }
];

const FAQS = [
  ['How do I book?', 'Open the service, fill in the short form and send it by WhatsApp or email. A booking is confirmed when we reply with the details and the price, not before.'],
  ['Can I book more than one service together?', 'Yes. A wedding with a food truck, transport for guests and extra staff can be one conversation and one quote. Mention everything in the notes.'],
  ['Where do you work?', 'We are based in Arroios, Lisbon, and work in Lisbon, Cascais and across Portugal. Travel and business services are also for people living abroad.'],
  ['Can you promise my visa will be approved?', 'No, and nobody honest can. The authorities decide. We help you choose the right route, prepare complete documents and avoid common mistakes.'],
  ['How do I pay?', 'We agree the price with you first, then send payment details with the confirmation. The shop sends your cart to us as an order request.'],
  ['Can you print just one item?', 'Yes. Design one piece in the shop, or ask for a quote if you need many.'],
  ['How do giveaways work?', 'Each one has its own prize, closing date and rules, published before it opens. Ask us to tell you when the next one starts.'],
  ['Which languages can I write in?', 'The website is in English. Write to us on WhatsApp in the language you are comfortable with and we will do our best to answer in it.'],
  ['Can I change or cancel?', 'Tell us as early as you can. The terms depend on the service and are included in your confirmation.']
];
