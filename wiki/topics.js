// Subjects, written by hand. [[slug|words]] links to another article. Each says what is real today and what this project imagines.
const TOPICS={
'topic-the-idea':['The idea','What United by Rail is',`United by Rail imagines one passenger railway for all of Europe: one map, one timetable and one ticket, from Iceland to the Caucasus.

Europe already has more railways than almost anywhere. What it lacks is a network. Each country built outward from its own capital, with its own track, its own rules and its own tickets, and the lines thin out near the borders. So this project starts from the gaps, and asks what would join them.

## What is real and what is not
The places, the borders and most of the routes are real. The lines, their names, the timetable and the fares are imagined. Some of the links the network needs are being built now, some are only talked about, and a few are invented here. Each article says which. See [[topic-links|tunnels and bridges]].

## Seven things it has to solve
Borders where trains stop. [[topic-track-widths|Tracks that do not match]]. [[topic-links|Seas and mountains]]. Short flights that still win. [[topic-night-trains|Trips too long for one day]]. [[topic-borderland|Towns that live across a border]]. And [[topic-tickets|dozens of separate tickets]].`],
'topic-track-widths':['Track widths','Why trains cannot simply run through',`Most of Europe uses rails 1,435 mm apart. Not all of it does.

Spain and Portugal mostly use 1,668 mm. Ireland uses 1,600 mm. Finland uses 1,524 mm. The Baltic states, Belarus, Ukraine, Moldova, Russia and the Caucasus use 1,520 mm. A normal train cannot cross from one to the other.

## What happens today
Passengers change trains at the border, or the train has its wheels changed or moved while people stay on board. Spain has built its high-speed lines to the 1,435 mm width, so those trains can run on into France. Rail Baltica is doing the same through Estonia, Latvia and Lithuania.

## In this network
Express lines run on 1,435 mm track all the way, which is why a line like [[x10|the Baltic]] is new for much of its length. InterCity and local lines keep the width their country has, so the change happens in the middle of a city, across a platform, rather than at a fence. The few InterCity lines that run on over a change of width use trains with adjustable wheels.`],
'topic-links':['Tunnels and bridges','The links that make one network possible','LINKS'],
'topic-borders':['Borders','Passports, clocks and customs',`Trains cross borders all over Europe without anyone noticing. In other places the border decides everything.

## Free movement
Most of western and central Europe belongs to the Schengen area, where there are no routine passport checks. Bulgaria and Romania joined fully in 2025. Cyprus has been cleared to join but has not done so yet, and Ireland and the United Kingdom are outside it, with free travel between the two of them. Countries can bring checks back for a while, and some do.

## Outside it
Trains into the United Kingdom, Türkiye, Ukraine, Moldova, the western Balkans outside the European Union and the Caucasus need a passport check. In this network that happens on the move, or while the train stands in a big station, so nobody waits in a siding at night.

## Routes that depend on peace
Lines into Russia and Belarus, across Ukraine, and between Armenia and its neighbours to the east and west are drawn as they could be, not as they are. Today many of those borders are closed or dangerous. They come last, in 2050, except inside Ukraine, whose railways never stopped running.`],
'topic-night-trains':['Night trains','Going to sleep in one country and waking in another',`An hour lost at an airport is an hour lost. An hour asleep costs nothing. That is the case for the night train, and it is strongest between 800 and 1,800 km, which is most of the distance between Europe’s big cities.

## Today
Night trains nearly vanished in the 2010s and have been coming back since, with Austria’s railway running the largest network.

## In this network
NIGHTLIST

There is one train each way every night on each line. They leave in the evening and avoid stopping between half past midnight and five in the morning, so nobody has to get off in the dark.`],
'topic-timetable':['The timetable','Every hour, at the same minute',`Express, InterCity and Borderland trains run every hour at the same minutes. If your train leaves at 08:14, there is another at 09:14 and 10:14. You learn one number and you know the day.

## Where it comes from
The Netherlands and Switzerland made this famous. In Switzerland, trains arrive in the big stations just before the hour, wait for each other, and leave just after. The change is built in, so a missed train costs an hour and no more.

## In this network
Lines run in mirror image in both directions, which makes trains going opposite ways meet at the same places every hour. Changes take at least seven minutes, and forty for a ship. The offsets were chosen by computer to make the busiest changes short. Times are in each country’s own [[topic-time-zones|time zone]].

You can try it yourself in Pulse Planner, one of the puzzles in [Rail Rush](../rush/index.html#pp).`],
'topic-time-zones':['Time zones','When the clock changes at a border',`Europe uses more time zones than its size suggests, and trains cross them at ground level.

Portugal, Ireland and the United Kingdom are an hour behind most of the continent. Finland, the Baltic states, Romania, Bulgaria, Greece, Moldova and Ukraine are an hour ahead. Türkiye, Belarus and western Russia are further on and do not change their clocks in summer, and neither does Iceland. Georgia, Armenia and Azerbaijan are further still.

Boards show the time where you are standing. Trip plans say when the clock changes along the way.`],
'topic-tickets':['Tickets','One ticket, whichever trains you take',`Buying a trip across three countries today can mean three websites, three tickets and nobody responsible when the first train is late.

## In this network
One ticket covers the whole trip. If you miss a connection, you take the next train. The price depends on distance, with a little more for the Express and for a bed.

## The passes
PASSLIST

These are made up for this project. You can compare them for your own trips in the [Companion](../companion/index.html#passes).`],
'topic-names':['Place names','Wien, Vienna, Bécs, Viedeň',`The city English speakers call Vienna is Wien on its own signs, Bécs in Hungary and Viedeň in Slovakia. All of them are right.

This project uses the English name when there is a common one, and the local name when there is not. Every page has a switch, in the menu, that shows the names on the signs instead. In places with more than one local language, it shows one of them.

The [Companion](../companion/index.html#words) has five useful station words in 30 languages.`],
'topic-borderland':['Borderland lines','Short trains for towns that share a border',`Many towns on a border have a bigger town just across it. The hospital, the job or the football club may be ten kilometres away in another country, and the last train there may have left in 1950.

Borderland lines are short and local, and most of them cross a border. They run every hour like everything else.

BLIST`],
'topic-ferries':['Ferries','Where the rails stop',`Some places will not have a tunnel in anyone’s lifetime. Ships reach them, on the same ticket, timed to meet the trains. You need forty minutes to change from one to the other.

FLIST`],
'topic-small-states':['The smallest countries','Seven states, one network',`Luxembourg has had railways since 1859 and has made its public transport free. Monaco has one station, underground. The Vatican has its own railway and a station, a few hundred metres long and used mostly for freight and the odd special train. Liechtenstein has a line through it that belongs to Austria’s railway.

Andorra has never had a railway. San Marino’s line from Rimini opened in 1932 and closed in 1944. Malta’s closed in 1931.

All of them are on this network: [[country-andorra|Andorra]], [[country-liechtenstein|Liechtenstein]], [[country-luxembourg|Luxembourg]], [[country-malta|Malta]], [[country-monaco|Monaco]], [[country-san-marino|San Marino]] and [[country-vatican-city|Vatican City]]. In Rail Rush you can try to [reach all seven](../rush/index.html#tiny) in 60 hours.`],
'topic-opening':['Opening year by year','How the network grows from 2030 to 2050','YEARS'],
'topic-line-names':['How lines get their names','Rivers, regions and stars',`Express lines are named after waters: rivers, a few seas and a lake they pass or run towards. A river does not belong to one country, which makes it a good name for a train that does not either.

InterCity lines are named after landscapes and regions, or after a river when they follow one across a border. Night trains are named after stars and constellations. Borderland lines take the name of what the two sides share, and sea lines the name of the water.`],
'topic-rail-rush':['Rail Rush','The games',`[Rail Rush](../rush/index.html) is a set of games played on this network with its own timetable. You can race a rival, claim countries, hide, chase, trade, or follow someone who slipped away by train. There are short daily puzzles too, and a journey of nine games from Lisbon to Istanbul.`],
'topic-glossary':['Words used here','A short list',`**Express (X)**: fast trains between countries, every hour, on their own track where they need it.

**InterCity (IC)**: hourly trains to the cities in between.

**Night (N)**: sleepers, one each way every night.

**Borderland (B)**: short local lines, most of them across a border.

**Sea (F)**: ferries on the same ticket.

**Gauge**: the distance between the rails. See [[topic-track-widths|track widths]].

**Hub**: a station where many lines meet at the same minute.

**Pulse**: that minute.

**Base tunnel**: a tunnel through the foot of a mountain, long and level, so trains do not have to climb.`]};
