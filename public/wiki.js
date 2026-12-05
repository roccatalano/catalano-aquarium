// The "About this variety" articles shown on each fish's card.
// Written for this site and checked against the sources listed with each one (December 2026).
const VARIETY={calico:'fantail',red:'fantail',pearl:'pearlscale',peach:'pearlscale',celestial:'celestial'};
const WIKI={
  fantail:{name:'fantail',
    intro:'The fantail is the classic fancy goldfish: an egg-shaped body, a tall fin on its back and a tail that splits into two fans.',
    facts:[['Adult size','15–20 cm'],['Lifespan','10–15 years, sometimes 20'],['Temperament','Peaceful'],['Care level','Good for beginners']],
    sections:[
      ['History and origin',['Fantails are among the oldest fancy types. Fancy tails were first recorded in China during the Ming dynasty (1368–1644), when goldfish began to be kept indoors in bowls.',
        'The fantail sold in Western shops is the plain cousin of Japan’s ryukin, which has the same build plus a tall hump behind its head. Many other fancy varieties were bred from fantail stock.']],
      ['Body and features',['A short, deep, egg-shaped body with no hump at the shoulder, and a high fin on the back.',
        'The tail fin is doubled, so from behind it shows four lobes. The fin underneath, near the tail, is doubled as well.',
        'Scales can be shiny and metallic, or the pearly, mottled kind you see on calico fish.']],
      ['Care notes',['One of the hardiest fancy goldfish, and often suggested as a first one.',
        'Like every round-bodied goldfish, it can struggle to keep its balance in the water if its diet is poor, so good food matters.']]],
    know:['The fantail is the starting point for fancier breeds such as the ryukin and the veiltail.','A well-kept fantail can live as long as a dog: 10 to 15 years is normal and 20 is possible.'],
    sources:[['Wikipedia: Fantail (goldfish)','https://en.wikipedia.org/wiki/Fantail_(goldfish)'],['Animal-World: Fantail goldfish','https://animal-world.com/fantail-goldfish']]},
  pearlscale:{name:'pearlscale',
    intro:'The pearlscale is the roundest goldfish there is, covered in raised scales that look like rows of tiny pearls.',
    facts:[['Adult size','Up to 20 cm'],['Also called','Chinshurin, golf ball goldfish'],['Temperament','Peaceful, slow swimmer'],['Care level','Needs some care']],
    sections:[
      ['History and origin',['A fairly recent variety, thought to have been developed in China in the early 1900s. In Japan it is called chinshurin.',
        'Show standards ask for a body deeper than two-thirds of its length, which is why prize pearlscales look almost like balls.']],
      ['Body and features',['Each scale has a hard, raised centre built up from calcium carbonate, the same mineral as chalk and eggshell.',
        'The body is short and nearly round, with a double tail like a fantail’s. A big one can reach the size of an orange.',
        'Pearlscales come in nearly every goldfish colour.']],
      ['Care notes',['The round shape has a cost. Pearlscales are prone to swim bladder problems, which affect how well they hold their position in the water.',
        'They are weak swimmers, so they do best with other slow fancy goldfish that will not beat them to the food.']]],
    know:['Its nicknames include the golf ball goldfish and the ping-pong goldfish.','A fully grown pearlscale can be as big as an orange.'],
    sources:[['Wikipedia: Pearlscale','https://en.wikipedia.org/wiki/Pearlscale'],['Fishkeeping World: Pearlscale goldfish','https://www.fishkeepingworld.com/pearlscale-goldfish']]},
  celestial:{name:'celestial eye',
    intro:'The celestial eye has eyes that point straight up, as if it is always watching the sky. It is also known as the stargazer.',
    facts:[['Adult size','About 12–15 cm'],['Also called','Stargazer, Choutengan'],['Temperament','Peaceful, easily out-competed'],['Care level','Intermediate']],
    sections:[
      ['History and origin',['The earliest known record is a Chinese scroll from 1772 that shows a goldfish with no back fin and bulging, upturned eyes. The variety is thought to have appeared in the 1700s as a mutation of the telescope-eyed goldfish, in China or possibly Korea.',
        'An old story says the fish were raised in dark jars with a narrow opening, so their eyes turned up towards the light. It is a myth. The upturned eyes are inherited.',
        'China put a celestial eye on a postage stamp in 1960.']],
      ['Body and features',['Babies hatch with ordinary eyes. Over about six months the eyes bulge outwards and then turn until the pupils face the surface.',
        'It has no fin on its back, a longer egg-shaped body and a double tail.']],
      ['Care notes',['Its sight is poor, so it struggles to compete for food with faster, sharper-eyed fish.',
        'Keep sharp ornaments out of the tank, because its eyes are exposed and easily hurt. It does best with other slow or limited-vision goldfish.']]],
    know:['In Japan this fish is known as the deme-ranchu.','A celestial eye’s eyes take about six months to finish turning upward.'],
    sources:[['Wikipedia: Celestial Eye','https://en.wikipedia.org/wiki/Celestial_Eye'],['Animal-World: Celestial eye goldfish','https://animal-world.com/celestial-eye-goldfish']]}
};
const STORY={title:'The goldfish story',paras:[
  'Every goldfish descends from a wild, grey-brown carp from China. Now and then one was born red or gold, and records of these go back more than 1,600 years, to the Jin dynasty.',
  'By the Song dynasty (960–1279) people were breeding them for their looks. In 1162 the empress had a pond built just for the red and gold ones.',
  'In the Ming dynasty goldfish moved indoors into bowls. Fish too delicate to survive in a pond could now be kept, and the fancy varieties grew from there.',
  'More than a thousand years of breeding have produced well over a hundred varieties, all still the same species: Carassius auratus.'],
  sources:[['Wikipedia: Goldfish','https://en.wikipedia.org/wiki/Goldfish'],['Britannica: Goldfish','https://www.britannica.com/animal/goldfish'],['PNAS: The evolutionary origin and domestication history of goldfish','https://pmc.ncbi.nlm.nih.gov/articles/PMC7703540']]};
