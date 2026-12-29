// One deck for both "Games for Everyone" games (Guess The… and Tabu).
// Rule: ONLY famous names. If someone at a family function wouldn't know it, it doesn't belong here.
//
// One card per line: answer | clue 1 | clue 2 | taboo word | extra clue (not for songs). What the clues mean depends on the category
// (see CATEGORIES below). Clues must not contain a word from the answer. Order doesn't matter, decks are shuffled.

export type Category = 'cartoons' | 'heroes' | 'heroines' | 'films' | 'music';
export type Industry = 'Telugu' | 'Hindi' | 'English' | 'Tamil' | 'Kannada';
export type Choice = Industry | 'Mix';
export type EveryoneCard = { name: string; clue1: string; clue2: string; word: string; extra?: string; industry?: Industry };

export const INDUSTRIES: Industry[] = ['Telugu', 'Hindi', 'English', 'Tamil', 'Kannada'];

// `one` completes the title "Guess The …". `clues` label the first two boxes in Tabu, `extra` the one beside the
// taboo word (songs have none: their first box already says which film they are from).
export const CATEGORIES: Record<Category, { label: string; one: string; about: string; clues: [string, string]; extra?: string }> = {
  cartoons: { label: 'Cartoons', one: 'Cartoon', about: 'Famous cartoon characters', clues: ['Who', 'Always'], extra: 'Friend or rival' },
  heroes: { label: 'Heroes', one: 'Hero', about: 'Heroes, comedians and villains', clues: ['Famous film', 'Known for'], extra: 'Another film' },
  heroines: { label: 'Heroines', one: 'Heroine', about: 'Famous film heroines', clues: ['Famous film', 'Known for'], extra: 'Another film' },
  films: { label: 'Films', one: 'Film', about: 'Famous films', clues: ['Year', 'Story'], extra: 'Hero & heroine' },
  music: { label: 'Music', one: 'Song', about: 'Famous songs', clues: ['From the film', 'Vibe'] },
};

const parse = (lines: string, industry?: Industry): EveryoneCard[] =>
  lines
    .trim()
    .split('\n')
    .map((l) => {
      const [name, clue1, clue2, word, extra] = l.split('|').map((s) => s.trim());
      return { name, clue1, clue2, word, extra, industry };
    });

const CARTOONS = parse(`
Tom|Grey house cat|Chasing a mouse|Frying pan|Spike the bulldog
Jerry|Small brown mouse|Escaping a cat|Cheese|Little Nibbles
Mickey Mouse|Black-eared mascot|Smiling in red shorts|White gloves|Minnie
Minnie Mouse|Polka-dot girlfriend|Wearing a bow|Disneyland|Daisy
Donald Duck|Bird in a sailor shirt|Losing his temper|No pants|Huey, Dewey and Louie
Goofy|Tall clumsy dog|Tripping over things|Green hat|Son Max
Pluto|Yellow pet dog|Sniffing around|Planet|Mickey
Scrooge McDuck|Super-rich uncle|Swimming in gold coins|Top hat|The Beagle Boys
Bugs Bunny|Grey rabbit|Outsmarting hunters|Carrot|Elmer Fudd
Daffy Duck|Black bird|Spitting while talking|Jealous|Porky Pig
Porky Pig|Shy pink animal|Stuttering|Bow tie|Petunia
Tweety|Tiny yellow canary|Spotting a cat|Cage|Granny
Sylvester|Black and white cat|Failing to eat a bird|Lisp|Tweety
Road Runner|Super-fast desert bird|Speeding away|Beep|Wile E. Coyote
Wile E. Coyote|Hungry desert hunter|Falling off cliffs|ACME|Road Runner
Tasmanian Devil|Brown wild beast|Spinning like a tornado|Australia|Bugs Bunny
Speedy Gonzales|Fastest mouse|Running for cheese|Sombrero|Sylvester
Elmer Fudd|Bald hunter|Hunting a rabbit|Shotgun|Bugs Bunny
Popeye|Sailor with big forearms|Fighting for his girl|Spinach|Olive Oyl
Olive Oyl|Tall thin girlfriend|Screaming for help|Hair bun|Popeye
Bluto|Big bearded bully|Kidnapping the girl|Beaten at the end|Popeye
Scooby-Doo|Scared Great Dane|Solving ghost mysteries|Snacks|Shaggy
Shaggy|Hungry scared teenager|Running with his dog|Green T-shirt|Velma and Daphne
Fred Flintstone|Stone Age dad|Driving with his feet|Bedrock|Barney Rubble
Yogi Bear|Hat-wearing park animal|Stealing picnic baskets|Jellystone|Boo-Boo
Pink Panther|Cool tall big cat|Walking silently|Saxophone|The Inspector
Woody Woodpecker|Red-headed bird|Drilling holes|Crazy laugh|Wally Walrus
Winnie the Pooh|Yellow bear in a red shirt|Looking for food|Honey|Piglet
Tigger|Orange striped friend|Bouncing|Tail like a spring|Eeyore
Garfield|Fat orange cat|Sleeping and eating|Lasagna|Odie
Snoopy|White beagle|Lying on his kennel|Charlie Brown|Woodstock
Casper|Friendly ghost|Looking for friends|Floating|The Ghostly Trio
Richie Rich|World's wealthiest kid|Spending money|Butler|Cadbury
Johnny Bravo|Muscular blond guy|Getting rejected by girls|Black sunglasses|Little Suzy
Dexter|Tiny boy genius|Inventing in secret|Sister|Dee Dee
Courage the Cowardly Dog|Pink pet|Saving an old couple|Middle of Nowhere|Muriel and Eustace
The Powerpuff Girls|Three flying sisters|Saving Townsville|Sugar and spice|Mojo Jojo
SpongeBob SquarePants|Yellow guy under the sea|Flipping burgers|Pineapple|Patrick
Mowgli|Jungle boy|Living with wolves|Red shorts|Bagheera
Baloo|Lazy singing bear|Relaxing in the jungle|Teacher|Mowgli
Simba|Lion cub|Becoming king|Africa|Timon and Pumbaa
Aladdin|Street boy|Flying on a carpet|Three wishes|Jasmine
Pinocchio|Wooden puppet|Telling lies|Nose|Geppetto
Peter Pan|Boy in green|Refusing to grow up|Neverland|Tinker Bell
Tarzan|Man raised by apes|Swinging on vines|Loud yell|Jane
He-Man|Blond muscle warrior|Raising his sword|Skeletor|Battle Cat
Captain Planet|Blue-skinned hero|Fighting pollution|Five rings|The Planeteers
SWAT Kats|Two fighter pilots|Flying a jet|Garage|Dark Kat
Noddy|Boy in Toyland|Driving a taxi|Bell on hat|Big Ears
Oswald|Blue octopus|Walking his hot-dog pet|Politeness|Weenie
Bob the Builder|Man in a yellow helmet|Fixing things|Tool belt|Wendy
Pingu|Baby penguin|Making noot-noot noises|Igloo|Sister Pinga
Pikachu|Yellow electric creature|Riding on a shoulder|Thunder|Ash
Doraemon|Blue robot cat|Pulling out gadgets|Pocket|Nobita
Nobita|Lazy boy in glasses|Failing exams|Crybaby|Shizuka
Shinchan|Naughty 5-year-old|Troubling his mom|Thick eyebrows|Dog Shiro
Goku|Spiky-haired fighter|Powering up|Seven balls|Vegeta
Daisy Duck|Bird with a pink bow|Scolding her boyfriend|High heels|Donald
Chip 'n' Dale|Two naughty chipmunks|Stealing nuts|Red nose|Donald Duck
Betty Boop|Black-and-white singer|Winking at everyone|Curly hair|Bimbo the dog
Felix the Cat|Black silent-film star|Solving trouble|Magic bag|The Professor
Mighty Mouse|Tiny flying superhero|Saving the day|Yellow suit|Oil Can Harry
Droopy|Slow sad dog|Speaking in a dull voice|"You know what? I'm happy"|The Wolf
Foghorn Leghorn|Loud giant rooster|Talking non-stop|"I say, I say"|Henery Hawk
Pepe Le Pew|French skunk|Chasing love|Bad smell|Penelope the cat
Yosemite Sam|Angry little cowboy|Firing two guns|Huge red moustache|Bugs Bunny
Marvin the Martian|Tiny alien|Planning to blow up Earth|Roman helmet|His dog K-9
Lola Bunny|Basketball-playing rabbit|Dribbling past everyone|Space Jam|Bugs
Barney Rubble|Short Stone Age neighbour|Laughing with his best friend|Bowling|Fred Flintstone
George Jetson|Dad living in the future|Flying to work|Folding car|Astro the dog
Top Cat|Smart alley boss|Fooling the policeman|Dustbin home|Officer Dibble
Velma|Smart girl in an orange sweater|Finding clues|Lost glasses|Shaggy
Daphne|Red-haired mystery girl|Getting captured|Purple dress|Fred Jones
Piglet|Tiny pink friend|Being scared|Acorns|Winnie the Pooh
Eeyore|Gloomy grey donkey|Feeling sad|Pinned-on tail|Tigger
Charlie Brown|Bald unlucky boy|Missing the football|Zigzag T-shirt|Snoopy
Odie|Yellow drooling dog|Getting kicked off the table|Long tongue|Garfield
Mojo Jojo|Evil genius monkey|Planning to rule the town|Turban|The Powerpuff Girls
Dee Dee|Ballet-dancing sister|Pressing the wrong button|Pink tutu|Dexter
Samurai Jack|Warrior lost in the future|Trying to go home|White robe|Aku
Ben 10|Boy with a special watch|Turning into aliens|Omnitrix|Gwen and Grandpa Max
Ed, Edd n Eddy|Three friends on one street|Trying to earn money|Jawbreakers|The Kanker Sisters
Cow and Chicken|Odd brother and sister|Fighting at home|Parents with only legs|The Red Guy
Patrick Star|Pink silly sea friend|Doing nothing|Lives under a rock|SpongeBob
Squidward|Grumpy neighbour|Playing the clarinet badly|Cashier|SpongeBob
Mr. Krabs|Red restaurant owner|Counting money|Secret burger formula|Plankton
Bagheera|Wise black panther|Guiding a jungle boy|Protector|Mowgli
Shere Khan|Striped jungle villain|Hunting a boy|Fear of fire|Mowgli
Kaa|Huge jungle snake|Hypnotising with his eyes|"Trust in me"|Mowgli
Timon|Funny skinny meerkat|Singing about no worries|Insects for dinner|Pumbaa
Pumbaa|Smelly warthog|Eating bugs|Gas problem|Timon
Mufasa|Great lion king|Teaching his son|Falls in a stampede|Scar
Dumbo|Baby circus elephant|Flying|Giant ears|Timothy Mouse
Bambi|Young forest deer|Learning to walk|Loses his mother|Thumper
Cinderella|Kind girl with a cruel stepmother|Cleaning the house|Glass slipper|Prince Charming
Snow White|Princess hiding in a forest|Singing to birds|Poisoned apple|Seven Dwarfs
Ariel|Red-haired mermaid|Dreaming of the land|Loses her voice|Flounder
Genie|Big blue magical friend|Granting wishes|Lamp|Aladdin
Captain Hook|One-handed pirate|Chasing a flying boy|Crocodile|Peter Pan
Tinker Bell|Tiny jealous fairy|Leaving a sparkling trail|Pixie dust|Peter Pan
Skeletor|Blue villain with a bone face|Attacking a castle|Evil laugh|He-Man
Ninja Turtles|Four green brothers|Fighting crime in the city|Pizza|Splinter
Optimus Prime|Leader robot|Changing into a truck|Autobots|Megatron
Homer Simpson|Lazy yellow dad|Eating doughnuts|"D'oh!"|Marge
Bart Simpson|Naughty yellow boy|Riding a skateboard|Spiky hair|Lisa
Chhota Bheem|Strong boy from Dholakpur|Saving the village|Laddoo|Chutki and Raju
Motu Patlu|Two friends from Furfuri Nagar|Getting into trouble|Samosa|Doctor Jhatka
Dora the Explorer|Girl with a backpack|Asking the audience for help|Map|Boots the monkey
Thomas the Tank Engine|Blue train with a face|Pulling coaches|Number 1|Percy
Shizuka|Sweet schoolgirl|Taking baths|Violin|Nobita
Gian|Big school bully|Singing horribly|Baseball|Suneo
Ash Ketchum|Boy in a cap|Catching creatures|Red and white ball|Pikachu
Vegeta|Proud alien prince|Trying to beat his rival|"Over 9000"|Goku
Ninja Hattori|Little blue warrior|Helping a schoolboy|Ding ding ding|Kenichi
Tintin|Young reporter|Travelling the world|Quiff hair|Snowy and Captain Haddock
Asterix|Tiny Gaul warrior|Beating up Romans|Magic potion|Obelix
The Smurfs|Tiny blue people|Living in mushroom houses|White caps|Gargamel
`);

const HEROES: Record<Industry, EveryoneCard[]> = {
  Telugu: parse(`
N. T. Rama Rao|Mayabazar|Playing gods on screen|Chief Minister|Patala Bhairavi
Akkineni Nageswara Rao|Devadasu|Tragic lover roles|Annapurna Studios|Prema Nagar
Superstar Krishna|Alluri Seetarama Raju|First cowboy hero in Telugu|350 films|Mosagallaku Mosagadu
Chiranjeevi|Indra|Dance steps|Blood bank|Khaidi
Nandamuri Balakrishna|Akhanda|Fierce dialogues|Slaps his thigh|Samarasimha Reddy
Nagarjuna|Annamayya|"King"|Bigg Boss|Shiva
Venkatesh|Nuvvu Naaku Nachav|"Victory"|Family audience|Drushyam
Mohan Babu|Pedarayudu|"Collection King"|University|Assembly Rowdy
Rajendra Prasad|Aha Naa Pellanta|Full-length comedy|Laughter|Ladies Tailor
Pawan Kalyan|Gabbar Singh|"Power Star"|Politics|Kushi
Mahesh Babu|Pokiri|"Prince" looks|Never ages|Okkadu
Prabhas|Chatrapathi|"Rebel Star"|Feeds everyone on set|Mirchi
Jr. NTR|Temper|"Man of Masses"|Grandfather|Simhadri
Ram Charan|Rangasthalam|"Mega Power Star"|Horses|Magadheera
Allu Arjun|Race Gurram|"Stylish Star"|National Award|Arya
Ravi Teja|Vikramarkudu|"Mass Maharaja"|Nonstop energy|Kick
Nani|Jersey|"Natural Star"|Radio jockey|Eega
Vijay Deverakonda|Geetha Govindam|"Rowdy"|Clothing brand|Arjun Reddy
Naga Chaitanya|Majili|Soft lover-boy roles|Race cars|Ye Maaya Chesave
Rana Daggubati|Baahubali|Giant villain king|Talk show|Leader
Ram Pothineni|iSmart Shankar|High-energy dance|"Ustaad"|Devadasu
Sobhan Babu|Manushulu Marali|Family-hero romances|Hair curl on forehead|Soggadu
Krishnam Raju|Bhakta Kannappa|"Rebel Star"|Prabhas's uncle|Bobbili Brahmanna
S. V. Ranga Rao|Mayabazar|Mythological giants|Ghatotkacha|Pathala Bhairavi
Gummadi|Mahamantri Timmarusu|Dignified father roles|Elder|Todu Needa
Kantha Rao|Lava Kusa|Sword-fight folklore films|Horse|Sapta Swarangal
Relangi|Missamma|Old-time comedy|Black-and-white era|Mayabazar
Padmanabham|Devata|Vintage comedy|Producer|Pandava Vanavasam
Rajababu|Tata Manavadu|Rapid-fire comedy|Skinny|Pichodi Pelli
Allu Ramalingaiah|Muthyala Muggu|Village comedy|Homeopathy doctor|Sankarabharanam
Rao Gopal Rao|Muthyala Muggu|Smooth-talking villain|Contractor|Vetagadu
Nutan Prasad|Patnam Vachina Pativrathalu|Comic villain|Wheelchair|Raja Ramesh
Kaikala Satyanarayana|Yamagola|Lord Yama roles|"Yamundu!"|Yamaleela
Kota Srinivasa Rao|Aha Naa Pellanta|Villain and comedian|Miser with a hanging chicken|Prathighatana
Brahmanandam|King|King of comedy|Memes|Dookudu
Ali|Yamaleela|Comedy sidekick|"Entha chaata"|Super
Sunil|Maryada Ramanna|Comedian turned lead|Six pack|Andala Ramudu
Venu Madhav|Dil|Short funny man|Mimicry|Lakshmi
M. S. Narayana|Dubai Seenu|Drunkard comedy|Teacher|Dookudu
Dharmavarapu Subramanyam|Nuvvu Nenu|Funny lecturer|Lizard|Okkadu
Babu Mohan|Mamagaru|Pair with Kota|Politician|Amma Donga
Tanikella Bharani|Shiva|Villain and writer|Shiva devotional songs|Mithunam
AVS|Mister Pellam|Bald comedian|"Thuttti"|Subhalagnam
Mallikarjuna Rao|Ladies Tailor|Rustic comedy|Batthala|Thammudu
Jagapathi Babu|Subhalagnam|Family hero turned villain|White beard|Legend
Srikanth|Pelli Sandadi|Family entertainers|Married Ooha|Khadgam
Rajasekhar|Ankusam|"Angry young man"|Doctor|Magaadu
Suman|Annamayya|Karate|Lord Venkateswara|Sivaji The Boss
Bhanu Chander|Nireekshana|80s action|Tiger|Tarangini
Naresh|Chitram Bhalare Vichitram|Comedy in a woman's getup|Vijaya Nirmala's son|Srivariki Premalekha
Allari Naresh|Sudigadu|Spoof comedies|EVV's son|Naandhi
Chandra Mohan|Siri Siri Muvva|Lucky pair for heroines|Short height|Padaharella Vayasu
Murali Mohan|Jagamemaya|Gentle family roles|Real estate|Athadu
Sarath Babu|Sagara Sangamam|Kind friend roles|Voice|Seethakoka Chilaka
Giri Babu|Jaganmohini|Villain and comedian|Raghu's father|Devatalara Deevinchandi
Nandamuri Harikrishna|Seethayya|Fiery dialogues|Chaitanya Ratham driver|Lahiri Lahiri Lahirilo
Kalyan Ram|Pataas|Action and production|Jr. NTR's brother|Bimbisara
Manchu Vishnu|Dhee|Comedy action|MAA president|Kannappa
Manchu Manoj|Vedam|Wild stunts|Rockstar|Prayanam
Nithiin|Jayam|Romantic comedies|Pawan Kalyan fan|Ishq
Gopichand|Yagnam|Tall action star|Began as a villain|Loukyam
Sharwanand|Shatamanam Bhavati|Natural acting|Farmer|Mahanubhavudu
Uday Kiran|Chitram|Hat-trick love stories|2000s heartthrob|Manasantha Nuvve
Tarun|Nuvve Kavali|"Lover boy"|Child artist|Priyamaina Neeku
Sumanth|Satyam|Soft roles|ANR's grandson|Malli Raava
Akhil Akkineni|Most Eligible Bachelor|Dance|Cricket|Hello
Varun Tej|Fidaa|Very tall|Lavanya Tripathi|Gaddalakonda Ganesh
Sai Dharam Tej|Supreme|Mega nephew|Bike accident|Virupaksha
Vaishnav Tej|Uppena|Mega debut|Fisherman|Kondapolam
Allu Sirish|Srirastu Subhamastu|Younger brother of a star|Producer's son|Gouravam
Nikhil Siddhartha|Karthikeya|Mystery adventures|Snake temple|Happy Days
Adivi Sesh|Goodachari|Spy thrillers|Writes his own scripts|Major
Teja Sajja|HanuMan|Young superhero|Child artist|Mirai
Naga Shaurya|Chalo|Boy next door|Archer|Oohalu Gusagusalade
Raj Tarun|Uyyala Jampala|Vizag slang|Short films|Kumari 21F
Siddu Jonnalagadda|DJ Tillu|Hyderabadi attitude|"Atluntadi manatoni"|Tillu Square
Vishwak Sen|Falaknuma Das|"Mass Ka Das"|Hyderabad youth|Ee Nagaraniki Emaindhi
Kartikeya|RX 100|Six-pack village boy|Motorbike|Bhaje Vaayu Vegam
Satyadev|Uma Maheswara Ugra Roopasya|Intense acting|Chappal vow|Bluff Master
Naveen Polishetty|Jathi Ratnalu|Comic timing|YouTube|Agent Sai Srinivasa Athreya
Sree Vishnu|Brochevarevarura|Quirky comedies|Fast mumbling dialogue|Samajavaragamana
Kiran Abbavaram|SR Kalyanamandapam|Rayalaseema youth|Software engineer|Ka
Sundeep Kishan|Venkatadri Express|Speedy thrillers|Restaurant|Prasthanam
Suhas|Colour Photo|Underdog roles|YouTube comedian|Writer Padmabhushan
Priyadarshi|Mallesham|Telangana slang|Funny friend|Balagam
Rahul Ramakrishna|Arjun Reddy|Best-friend comedy|Shiva|Jathi Ratnalu
Vennela Kishore|Geethanjali|Modern comedian|Deadpan face|Goodachari
Saptagiri|Prema Katha Chitram|Screaming comedy|Tirupati|Venkatadri Express
Prudhvi Raj|Khadgam|"30 years industry"|Politician|Loukyam
Posani Krishna Murali|Temper|Loud odd dialogues|"Raja, love you"|Julayi
Rao Ramesh|Kotha Bangaru Lokam|Calm villainy|Lecturer|Pushpa
Sai Kumar|Police Story|Powerful voice|Dubbing|Prasthanam
Aadi|Prema Kavali|Youth romance|Cricket|Lovely
Srihari|Bhadrachalam|"Real Star"|Sherkhan|Magadheera
Prakash Raj|Okkadu|Villain and father|National awards|Bommarillu
Sonu Sood|Arundhati|Tall villain|Helped migrants|Dookudu
Sivaji|Mantra|Small-budget hits|Bigg Boss|Court
Venu Thottempudi|Swayamvaram|Light comedy|Tall lead of the 90s|Hanuman Junction
Navdeep|Chandamama|Youthful side roles|Bigg Boss|Arya 2
Siddharth|Bommarillu|Lover boy|Speaks his mind|Nuvvostanante Nenoddantana
Varun Sandesh|Happy Days|College romance|America-raised|Kotha Bangaru Lokam
Bellamkonda Sreenivas|Alludu Seenu|Mass action|Producer's son|Rakshasudu
Nara Rohit|Solo|Offbeat scripts|CM's family|Prathinidhi
Sudheer Babu|Sammohanam|Fitness|Badminton|Prema Katha Chitram
R. Narayana Murthy|Erra Sainyam|Revolution films|Red flag|Orey Rikshaw
L. B. Sriram|Hanuman Junction|Rapid slang comedy|Dialogue writer|Chala Bagundi
Aadhi Pinisetty|Rangasthalam|Hero and villain|Director's son|Sarrainodu
`, 'Telugu'),
  Hindi: parse(`
Amitabh Bachchan|Deewaar|Angry young man|Quiz show|Sholay
Shah Rukh Khan|Baazigar|King of romance|Open arms|Chak De! India
Salman Khan|Sultan|"Bhai"|Bracelet|Dabangg
Aamir Khan|Lagaan|"Mr. Perfectionist"|Skips award shows|3 Idiots
Akshay Kumar|Hera Pheri|"Khiladi"|Wakes up at 4 am|Welcome
Ajay Devgn|Singham|Intense eyes|Standing on two bikes|Drishyam
Hrithik Roshan|Krrish|Greek god looks|Rubber-like dance|Kaho Naa Pyaar Hai
Ranbir Kapoor|Rockstar|Film family heir|Football|Barfi!
Ranveer Singh|Gully Boy|Crazy outfits|Loud energy|Padmaavat
Dharmendra|Sholay|Bollywood's "He-Man"|Punjab|Chupke Chupke
Rajesh Khanna|Anand|First superstar|Letters in blood|Aradhana
Dilip Kumar|Mughal-E-Azam|"Tragedy King"|Peshawar|Devdas
Raj Kapoor|Awaara|"The Showman"|Russia|Shree 420
Dev Anand|Guide|Evergreen star|Tilted cap|Jewel Thief
Shammi Kapoor|Junglee|Shouting "Yahoo!"|Elvis|Teesri Manzil
Sunny Deol|Gadar|Angry shouting|Hand pump|Border
Sanjay Dutt|Munna Bhai M.B.B.S.|"Baba"|Long hair|Vaastav
Anil Kapoor|Mr. India|Saying "Jhakaas"|Never ages|Nayak
Govinda|Coolie No. 1|Comedy and dance|Bright shirts|Partner
Jackie Shroff|Ram Lakhan|Saying "Bhidu"|Plants|Hero
Mithun Chakraborty|Disco Dancer|Dance moves|White suit|Agneepath
Rishi Kapoor|Bobby|Romantic hero|Sweaters|Karz
Shahid Kapoor|Jab We Met|Dance and intense roles|Backup dancer|Kabir Singh
Saif Ali Khan|Hum Tum|Royal family|Nawab|Omkara
John Abraham|Dhoom|Muscles|Superbikes|Madras Cafe
Tiger Shroff|Baaghi|Flying kicks|Martial arts|Heropanti
Kartik Aaryan|Pyaar Ka Punchnama|Long monologue|Gwalior|Bhool Bhulaiyaa 2
Vicky Kaushal|Uri|Soldier roles|Engineer|Sam Bahadur
Irrfan Khan|The Lunchbox|Acting with his eyes|Hollywood|Hindi Medium
Shashi Kapoor|Deewaar|"Mere paas maa hai"|Curly smile|Kabhi Kabhie
Sanjeev Kumar|Sholay|Older-man roles|Thakur without arms|Koshish
Vinod Khanna|Amar Akbar Anthony|Handsome action|Left films for Osho|Qurbani
Feroz Khan|Qurbani|Cowboy style|Horses|Welcome
Jeetendra|Himmatwala|White shoes|"Jumping Jack"|Farz
Manoj Kumar|Upkar|Patriotic films|"Bharat"|Kranti
Rajendra Kumar|Mother India|"Jubilee" star|Silver-jubilee hits|Sangam
Raaj Kumar|Waqt|Punchy dialogues|"Jaani"|Pakeezah
Sunil Dutt|Mother India|Rebel son|Politician father|Padosan
Guru Dutt|Pyaasa|Melancholy classics|Director too|Kaagaz Ke Phool
Kishore Kumar|Padosan|Crazy comedy|Yodelling|Chalti Ka Naam Gaadi
Ashok Kumar|Kismet|Grandfatherly elder|"Dadamoni"|Khoobsurat
Balraj Sahni|Do Bigha Zamin|Common-man acting|Rickshaw|Garm Hava
Prithviraj Kapoor|Mughal-E-Azam|Booming voice|Emperor Akbar|Awaara
Biswajeet|Bees Saal Baad|60s romance|Bengali|Kohraa
Joy Mukherjee|Love in Tokyo|60s romance|Hill stations|Ziddi
Randhir Kapoor|Rampur Ka Lakshman|Goofy hero|Kareena's father|Jawani Diwani
Amol Palekar|Gol Maal|Office-going hero|Fake moustache|Chhoti Si Baat
Farooq Shaikh|Chashme Buddoor|Soft-spoken charm|Lucknow manners|Umrao Jaan
Naseeruddin Shah|A Wednesday|Theatre great|National School of Drama|Masoom
Om Puri|Ardh Satya|Rough face, deep voice|Theatre|Maachis
Anupam Kher|Saaransh|Bald character actor|FBI look-alike roles|Dilwale Dulhania Le Jayenge
Amrish Puri|Mr. India|Booming villain|"Mogambo khush hua"|Karan Arjun
Amjad Khan|Sholay|Iconic dacoit|"Kitne aadmi the?"|Muqaddar Ka Sikandar
Pran|Zanjeer|Smoke-ring villain|Sher Khan|Don
Ajit|Kaalicharan|Suave villain|"Mona darling"|Zanjeer
Danny Denzongpa|Agneepath|North-east villain|Kancha Cheena|Hum
Gulshan Grover|Ram Lakhan|"Bad Man"|Hollywood too|Mohra
Shakti Kapoor|Raja Babu|Comic villain|"Aao Lolita"|Andaz Apna Apna
Prem Chopra|Bobby|Polite villain|Introduces himself by name|Upkar
Ranjeet|Sharaabi|Villain with open shirt|Gold chain|Amar Akbar Anthony
Kader Khan|Hero No. 1|Comedy and dialogue writing|Professor|Dulhe Raja
Johnny Lever|Baazigar|Comedy|Stand-up pioneer|Golmaal 3
Paresh Rawal|Hera Pheri|Comic genius|Babu Bhaiya|OMG
Rajpal Yadav|Bhool Bhulaiyaa|Tiny comedian|Chhota Don|Chup Chup Ke
Mehmood|Padosan|Old-time comedy|South Indian accent|Bombay to Goa
Asrani|Sholay|Comic jailer|"Angrezon ke zamane ka"|Chupke Chupke
Johnny Walker|C.I.D.|Drunkard comedy|Bus conductor once|Pyaasa
Satish Shah|Jaane Bhi Do Yaaro|Funny corpse role|Sitcom dad|Main Hoon Na
Boman Irani|3 Idiots|College-head roles|"Virus"|Munna Bhai M.B.B.S.
Arshad Warsi|Munna Bhai M.B.B.S.|Sidekick comedy|"Circuit"|Jolly LLB
Nana Patekar|Krantiveer|Angry speeches|Machine-gun dialogue|Welcome
Manoj Bajpayee|Satya|Intense acting|Bhiku Mhatre|Gangs of Wasseypur
Nawazuddin Siddiqui|Gangs of Wasseypur|Small man, big villain|Was a watchman|The Lunchbox
Pankaj Tripathi|Stree|Calm small-town humour|Kaleen Bhaiya|Mimi
Rajkummar Rao|Stree|Everyman hero|Newton|Shahid
Ayushmann Khurrana|Vicky Donor|Taboo-topic comedies|Sings too|Andhadhun
Varun Dhawan|Badlapur|Dance comedies|David's son|Student of the Year
Sidharth Malhotra|Shershaah|Army hero|Captain Vikram Batra|Ek Villain
Arjun Kapoor|Ishaqzaade|Rough-edged hero|Lost weight|2 States
Aditya Roy Kapur|Aashiqui 2|Sad singer role|Alcohol|Malang
Sushant Singh Rajput|M.S. Dhoni: The Untold Story|TV to films|Telescope|Chhichhore
Abhishek Bachchan|Guru|Star's tall son|Kabaddi team|Dhoom
Emraan Hashmi|Murder|"Serial kisser"|Hit songs|Jannat
Akshaye Khanna|Dil Chahta Hai|Subtle acting|Receding hair|Dhurandhar
Bobby Deol|Animal|Silent villain comeback|Long hair in the 90s|Soldier
Farhan Akhtar|Bhaag Milkha Bhaag|Director turned actor|Sprinter|Rock On!!
Riteish Deshmukh|Housefull|Comedy|CM's son|Ek Villain
Vivek Oberoi|Company|Action and villain roles|Suresh's son|Saathiya
R. Madhavan|3 Idiots|Sweet smile|Farhan the photographer|Tanu Weds Manu
Randeep Hooda|Highway|Intense transformations|Horse riding|Sarbjit
Vidyut Jammwal|Commando|Martial arts|Kalaripayattu|Khuda Haafiz
Suniel Shetty|Hera Pheri|90s action|Restaurant "Shyam"|Dhadkan
Chunky Panday|Tezaab|"I'm a joking"|Ananya's father|Housefull
Aditya Pancholi|Saathi|90s action|Villain|Yes Boss
Rahul Roy|Aashiqui|One-hit romantic|Centre-parted long hair|Junoon
Kumar Gaurav|Love Story|Overnight teen idol|Jubilee star's son|Naam
Arjun Rampal|Om Shanti Om|Model turned villain|Mukesh Mehra|Rock On!!
Kay Kay Menon|Special Ops|Serious acting|Himmat Singh|Black Friday
Jimmy Shergill|Mohabbatein|Loses the girl|Turban|Tanu Weds Manu
Abhay Deol|Dev.D|Indie films|Spanish holiday|Oye Lucky! Lucky Oye!
Tusshar Kapoor|Golmaal|Silent comedy role|Ekta's brother|Khakee
Kunal Khemu|Go Goa Gone|Child artist|Soha|Kalyug
Jaideep Ahlawat|Raazi|Powerful cop|Hathiram|Jaane Jaan
Vikrant Massey|12th Fail|Real-life student role|UPSC|Haseen Dillruba
Diljit Dosanjh|Udta Punjab|Singer in a turban|Coachella|Good Newwz
`, 'Hindi'),
  English: parse(`
Tom Cruise|Top Gun|Doing his own stunts|Running|Mission: Impossible
Leonardo DiCaprio|Titanic|Long wait for an Oscar|Climate|Inception
Brad Pitt|Fight Club|Good looks|Always eating on screen|Troy
Johnny Depp|Pirates of the Caribbean|Strange characters|Rum|Edward Scissorhands
Robert Downey Jr.|Iron Man|Witty genius role|Comeback|Sherlock Holmes
Chris Hemsworth|Thor|Norse god role|Australia|Extraction
Chris Evans|Captain America|Carrying a shield|Boston|Knives Out
Dwayne Johnson|Jumanji|Wrestler turned star|Raised eyebrow|San Andreas
Arnold Schwarzenegger|The Terminator|Bodybuilding|Governor|Predator
Sylvester Stallone|Rocky|Boxer role|Stairs|Rambo
Bruce Lee|Enter the Dragon|Kung fu|Nunchucks|The Way of the Dragon
Jackie Chan|Rush Hour|Funny fights|Broken bones|Police Story
Will Smith|Men in Black|Rapper turned hero|Slap|I Am Legend
Keanu Reeves|The Matrix|John Wick role|Kindness|Speed
Vin Diesel|Fast & Furious|Bald street racer|Family|xXx
Jason Statham|The Transporter|British action hero|Diver|The Meg
Tom Hanks|Forrest Gump|Nicest man in Hollywood|Typewriters|Cast Away
Robert De Niro|Taxi Driver|Gangster roles|Mirror|Raging Bull
Al Pacino|The Godfather|Mafia roles|Hoo-ah!|Scarface
Morgan Freeman|The Shawshank Redemption|Deep voice|Playing God|Bruce Almighty
Christian Bale|The Dark Knight|Extreme weight changes|Cave|American Psycho
Hugh Jackman|X-Men|Metal claws|Circus|The Greatest Showman
Ryan Reynolds|Deadpool|Sarcasm|Canada|Free Guy
Ryan Gosling|La La Land|Quiet charm|Ken|The Notebook
Daniel Radcliffe|Harry Potter|Boy wizard role|Round glasses|The Woman in Black
Daniel Craig|Casino Royale|Secret agent role|Martini|Skyfall
Jim Carrey|The Mask|Rubber face|Green|The Truman Show
Tom Holland|Spider-Man|Playing a teen superhero|Spoilers|Uncharted
Cillian Murphy|Oppenheimer|Blue eyes|Flat cap|28 Days Later
Clint Eastwood|The Good, the Bad and the Ugly|Cowboy roles|Poncho|Dirty Harry
Charlie Chaplin|Modern Times|Silent comedy|Walking stick|The Kid
Harrison Ford|Indiana Jones|Adventure|Whip and hat|Blade Runner
George Clooney|Ocean's Eleven|Silver-haired charm|Coffee ads|Gravity
Matt Damon|The Bourne Identity|Smart action|Stuck on Mars|Good Will Hunting
Ben Affleck|Argo|Actor and director|Batman|Gone Girl
Mel Gibson|Braveheart|Epic hero|Blue face paint|Lethal Weapon
Bruce Willis|Die Hard|Tough cop|Bald head|The Sixth Sense
Nicolas Cage|Face/Off|Wild acting|National treasure hunter|Ghost Rider
John Travolta|Grease|Dancing|Pulp dance with Uma|Saturday Night Fever
Samuel L. Jackson|Pulp Fiction|Shouting speeches|Eye patch|Snakes on a Plane
Denzel Washington|Training Day|Commanding presence|"King Kong ain't got nothing on me"|The Equalizer
Sean Connery|Goldfinger|First Bond|Scottish accent|The Untouchables
Roger Moore|Live and Let Die|Witty Bond|Raised eyebrow|Moonraker
Pierce Brosnan|GoldenEye|90s Bond|Irish|Mamma Mia!
Russell Crowe|Gladiator|Angry warrior|Rome|A Beautiful Mind
Heath Ledger|The Dark Knight|Villain of a lifetime|"Why so serious?"|Brokeback Mountain
Joaquin Phoenix|Joker|Disturbed roles|Stairs dance|Her
Jack Nicholson|The Shining|Crazy grin|Axe through a door|As Good as It Gets
Marlon Brando|The Godfather|Mumbling don|Cat on lap|On the Waterfront
Anthony Hopkins|The Silence of the Lambs|Chilling calm|Cannibal doctor|Thor
Robin Williams|Mrs. Doubtfire|Fast comedy|Dressed as a nanny|Jumanji
Eddie Murphy|Beverly Hills Cop|Laugh and many roles|Voice of Donkey|Coming to America
Jack Black|School of Rock|Loud comedy|Panda voice|Jumanji
Adam Sandler|Grown Ups|Goofy comedies|Netflix deal|Click
Ben Stiller|Night at the Museum|Awkward comedy|Meet the in-laws|Zoolander
Owen Wilson|Wedding Crashers|Laid-back comedy|"Wow"|Cars
Rowan Atkinson|Johnny English|Silent comedy|Teddy and a Mini|Love Actually
Steve Carell|Despicable Me|Awkward boss|Gru|The 40-Year-Old Virgin
Will Ferrell|Elf|Shouting comedy|News anchor|Step Brothers
Mark Wahlberg|Ted|Working-class action|Rapper once|Transformers: Age of Extinction
Chris Pratt|Guardians of the Galaxy|Funny adventurer|Dinosaur trainer|Jurassic World
Chris Rock|Grown Ups|Stand-up comedy|Slapped at the Oscars|Madagascar
Kevin Hart|Ride Along|Short comedian|Fights with The Rock|Central Intelligence
Mark Ruffalo|The Avengers|Gentle scientist|Turns green|Spotlight
Jeremy Renner|The Hurt Locker|Archer|Snowplough accident|Mission: Impossible – Fallout
Tom Hiddleston|Thor|Trickster brother|Horned helmet|Kong: Skull Island
Paul Rudd|Ant-Man|Never ages|Shrinking|Clueless
Benedict Cumberbatch|Doctor Strange|Sharp British voice|Sherlock|The Imitation Game
Chadwick Boseman|Black Panther|Dignified king|"Wakanda forever"|42
Tobey Maguire|Spider-Man|Shy hero|Upside-down kiss|The Great Gatsby
Andrew Garfield|The Social Network|Emotional British lead|Second web-slinger|Hacksaw Ridge
Robert Pattinson|Twilight|Pale vampire|New Batman|Tenet
Henry Cavill|Man of Steel|Muscular Brit|Superman|Enola Holmes
Jason Momoa|Aquaman|Long-haired giant|Trident|Dune
Zachary Levi|Shazam!|Kid in a grown body|TV spy|Tangled
Michael Keaton|Batman|80s to now comeback|Ghost with striped suit|Birdman
Michael Caine|The Prestige|Cockney gentleman|Alfred the butler|The Italian Job
Gary Oldman|Darkest Hour|Chameleon|Commissioner Gordon|Léon: The Professional
Liam Neeson|Taken|"I will find you"|Particular skills|Schindler's List
Ian McKellen|The Lord of the Rings|Wise old wizard|"You shall not pass"|X-Men
Orlando Bloom|The Lord of the Rings|Elf archer|Blacksmith and pirates|Troy
Elijah Wood|The Lord of the Rings|Big blue eyes|Ring carrier|Sin City
Matthew McConaughey|Interstellar|Southern drawl|"Alright, alright, alright"|Dallas Buyers Club
Michael Douglas|Wall Street|"Greed is good"|Hank Pym|Basic Instinct
Kevin Costner|Dances with Wolves|Western hero|Yellowstone|The Bodyguard
Kevin Bacon|Footloose|80s dance film|Six degrees|Apollo 13
Patrick Swayze|Ghost|Romantic dancer|Pottery wheel|Dirty Dancing
Richard Gere|Pretty Woman|Silver-haired romance|Shilpa Shetty kiss|Chicago
Hugh Grant|Notting Hill|Shy British charm|Bookshop|Love Actually
Colin Firth|The King's Speech|Proper Englishman|Stammer|Kingsman: The Secret Service
Eddie Redmayne|The Theory of Everything|Gentle acting|Stephen Hawking|Fantastic Beasts and Where to Find Them
Timothée Chalamet|Dune|Slim young star|Chocolate maker|Call Me by Your Name
Austin Butler|Elvis|Rockstar role|Kept the accent|Dune: Part Two
Jamie Foxx|Django Unchained|Actor and singer|Blind pianist|Ray
Idris Elba|Luther|Deep-voiced Brit|Guards the rainbow bridge|Hobbs & Shaw
Jet Li|Romeo Must Die|Kung fu|Chinese|Lethal Weapon 4
Jean-Claude Van Damme|Bloodsport|Splits and kicks|Belgium|Kickboxer
Steven Seagal|Under Siege|Aikido|Ponytail|Hard to Kill
Chuck Norris|The Way of the Dragon|Roundhouse kick|Internet jokes|Delta Force
Paul Walker|The Fast and the Furious|Street racing|Blue Skyline|Into the Blue
John Cena|Trainwreck|Wrestler turned star|"You can't see me"|The Suicide Squad
Dave Bautista|Guardians of the Galaxy|Wrestler turned star|Drax|Spectre
Jason Bateman|Horrible Bosses|Dry humour|Money laundering|Game Night
Channing Tatum|Magic Mike|Dance|Stripper role|21 Jump Street
Zac Efron|High School Musical|Teen heartthrob|Basketball|Baywatch
Sam Worthington|Avatar|Blue alien body|Australian|Clash of the Titans
Pedro Pascal|Gladiator II|Internet's favourite dad|Helmet and Baby Yoda|The Fantastic Four: First Steps
Danny DeVito|Twins|Very short|The Penguin|Matilda
`, 'English'),
  Tamil: parse(`
M. G. Ramachandran|Ulagam Sutrum Valiban|"Makkal Thilagam"|Chief Minister|Adimai Penn
Sivaji Ganesan|Veerapandiya Kattabomman|"Nadigar Thilagam"|Powerful dialogues|Thillana Mohanambal
Rajinikanth|Baashha|Style|Bus conductor|Enthiran
Kamal Haasan|Nayakan|"Ulaganayagan"|Ten roles|Indian
Vijayakanth|Chinna Gounder|"Captain"|Kicks off the wall|Ramanaa
Vijay|Ghilli|"Thalapathy"|Politics|Thuppakki
Ajith Kumar|Mankatha|"Thala"|Car racing|Billa
Suriya|Singam|Roaring policeman role|Rolex|Ghajini
Vikram|Anniyan|"Chiyaan"|Changes his body|Sethu
Dhanush|Asuran|Boy-next-door looks|Kolaveri|Vada Chennai
Silambarasan|Vinnaithaandi Varuvaayaa|"STR"|Child artist|Maanaadu
Karthi|Kaithi|Rural roles|Elder brother is a star|Paruthiveeran
Vijay Sethupathi|96|"Makkal Selvan"|Accountant|Maharaja
Sivakarthikeyan|Amaran|TV host turned hero|Mimicry|Doctor
Madhavan|Alaipayuthey|"Maddy"|Rocket scientist|Minnale
Arvind Swamy|Roja|Chocolate-boy looks|Businessman|Bombay
Prabhu Deva|Kadhalan|Dance|Boneless|Minsara Kanavu
Arjun Sarja|Gentleman|"Action King"|Karate|Mudhalvan
Raghava Lawrence|Kanchana|Ghost comedies|Choreographer|Muni
Sarathkumar|Suryavamsam|"Supreme Star"|Bodybuilder|Nattamai
Sathyaraj|Baahubali|Loyal slave role|Backstab|Amaidhi Padai
Prabhu|Chinna Thambi|"Ilaya Thilagam"|Dimples|Agni Natchathiram
Vishal|Sandakozhi|Action hero|Tall|Thimiru
Ravi Mohan|Thani Oruvan|Honest cop role|Changed his name|Santosh Subramaniam
Gemini Ganesan|Missiamma|"King of romance"|Many wives|Kalyana Parisu
S. S. Rajendran|Poompuhar|Pure Tamil dialogue|"Latchiya Nadigar"|Parasakthi
M. R. Radha|Ratha Kanneer|Sharp satire|Shot MGR|Pava Mannippu
Nagesh|Server Sundaram|Rubber-bodied comedy|Waiter|Thiruvilaiyadal
N. S. Krishnan|Nallathambi|Comedy with a message|"Kalaivanar"|Manamagal
Thangavelu|Kalyana Parisu|Vintage comedy|Fake writer|Adutha Veettu Penn
Cho Ramaswamy|Muhammad bin Tughluq|Political satire|Bald magazine editor|Thenmazhai
Jaishankar|Vallavan Oruvan|Spy films|"James Bond of the South"|Iravum Pagalum
Ravichandran|Kadhalikka Neramillai|60s romance|Colour comedy film|Idhaya Kamalam
Sivakumar|Sindhu Bhairavi|Clean image|Painter; father of two stars|Rosaappo Ravikkaikaari
Muthuraman|Nenjil Or Aalayam|Gentle second lead|Died during a shoot|Kadhalikka Neramillai
Major Sundarrajan|Motor Sundaram Pillai|Says it in Tamil and English|Army man|Gnana Oli
M. N. Nambiar|Aayirathil Oruvan|Villain to MGR|Sabarimala pilgrim|Enga Veettu Pillai
V. K. Ramasamy|Arunachalam|Funny old man|Nasal voice|Paruva Kaalam
Thengai Srinivasan|Thillu Mullu|Gullible boss|Moustache rule|Kasethan Kadavulada
Goundamani|Karakattakkaran|Insult comedy|Banana joke|Nattamai
Senthil|Karakattakkaran|Gets beaten in comedy|Banana joke|Jai Hind
Vadivelu|Imsai Arasan 23am Pulikeci|Meme king|"Contractor Nesamani"|Winner
Vivek|Run|Comedy with a message|Planted trees|Anniyan
Santhanam|Boss Engira Bhaskaran|One-liner comedy|"Nanbenda"|Dhilluku Dhuddu
Soori|Vennila Kabadi Kuzhu|Comedian turned hero|50 parottas|Viduthalai
Yogi Babu|Mandela|Curly-haired comedian|Vote|Kolamaavu Kokila
Karunas|Nandha|Short comedian|"Lodukku"|Dindigul Sarathy
Ganja Karuppu|Pithamagan|Village comedy|Dark comedian|Paruthiveeran
Manivannan|Amaidhi Padai|Political comedy|Director too|Ullathai Allitha
Janagaraj|Nayakan|Laughing comedian|"En pondatti oorukku poyitta"|Agni Natchathiram
Charle|Kadhalukku Mariyadhai|Side comedian|Friends gang|Friends
Y. G. Mahendran|Paritchaikku Neramaachu|Stage dramas|Rajini's relative|Uruvangal Maralam
Crazy Mohan|Avvai Shanmughi|Wordplay comedy|Dialogue writer|Vasool Raja MBBS
Delhi Ganesh|Michael Madana Kama Rajan|Father and cook roles|Fish in sambar|Avvai Shanmughi
Nassar|Thevar Magan|Long nose, great actor|Bijjaladeva|Kuruthipunal
Raghuvaran|Baashha|Stylish villain|Mark Antony|Mudhalvan
Radha Ravi|Annamalai|Loud villain|Union leader|Uzhaippali
Anandaraj|Baashha|90s villain|Comedy comeback|Naanum Rowdy Dhaan
Ponnambalam|Nattamai|Stunt villain|Tall muscle man|Muthu
Mansoor Ali Khan|Captain Prabhakaran|Villain who rants|Leo's den|Gentleman
Napoleon|Seevalaperi Pandi|Village muscle|Minister|Ettupatti Rasa
Karthik|Agni Natchathiram|Romantic mischief|"Navarasa Nayagan"|Mouna Ragam
Murali|Idhayam|Shy love failure|Never tells his love|Poovilangu
Mohan|Mouna Ragam|"Mike" hero|Singing on stage|Payanangal Mudivathillai
Ramarajan|Karakattakkaran|Village musicals|Bright shirts and cows|Enga Ooru Pattukaran
Pandiarajan|Aan Paavam|Short funny hero|Director too|Katha Nayagan
Bhagyaraj|Mundhanai Mudichu|Screenplay king|Drumstick|Andha 7 Naatkal
Parthiban|Pudhea Paadhai|Wordplay and solo film|One slipper|Oththa Seruppu Size 7
T. Rajendar|Uyirullavarai Usha|Rhyming speeches|Long hair and beard|Mythili Ennai Kaathali
S. V. Sekar|Manal Kayiru|Stage comedy|Marriage conditions|Kudumbam Oru Kadambam
Rahman|Pudhu Pudhu Arthangal|80s dancer|Rasheed|Sangamam
Suresh|Panneer Pushpangal|80s youth hero|Villain comeback|Thalaivaa
Vineeth|Kadhal Desam|Classical dancer|Friendship triangle|Chandramukhi
Abbas|Kadhal Desam|90s chocolate boy|Toilet cleaner ad|Padayappa
Prashanth|Jeans|90s heartthrob|Twins and Aishwarya Rai|Jodi
Shaam|12B|2000s hero|Bus that changes life|Iyarkai
Srikanth|Roja Kootam|2000s romance|Called Sriram elsewhere|Nanban
Jiiva|Raam|Boy next door|Reporter-photographer|Ko
Jai|Chennai 600028|Shy youth roles|Road accident film|Engaeyum Eppothum
Shiva|Thamizh Padam|Spoof hero|Radio jockey|Kalakalappu
Premgi Amaren|Chennai 600028|Venkat Prabhu's brother|"Enna kodumai sir idhu"|Goa
Bharath|Kadhal|Tragic village love|Mechanic|Boys
Narain|Chithiram Pesuthadi|Cop in one night|Bejoy|Kaithi
Vimal|Kalavani|Village prankster|Radio trick|Pasanga
Atharvaa|Paradesi|Tea-estate slave role|Murali's son|Imaikkaa Nodigal
Arya|Naan Kadavul|Bald aghori role|Cycling|Raja Rani
Siddharth|Boys|Lover boy|Chittha's uncle|Jigarthanda
S. J. Suryah|Vaali|Over-the-top villain|Director first|Mark Antony
Samuthirakani|Naadodigal|Preachy good man|Director too|Visaranai
Cheran|Autograph|Emotional village films|School love|Pandavar Bhoomi
Sasikumar|Subramaniapuram|80s Madurai|Beard and friendship|Naadodigal
Kishore|Vada Chennai|Quiet cop or don|Veerappan|Polladhavan
Prakash Raj|Ghilli|"Chellam!"|Muthupandi|Kanchivaram
Pasupathy|Sarpatta Parambarai|Boxing coach|Rangan Vaathiyar|Virumaandi
Bobby Simha|Jigarthanda|Madurai rowdy|Assault Sethu|Iraivi
Ashok Selvan|Oh My Kadavule|Modern romance|Golden ticket|Por Thozhil
Harish Kalyan|Pyaar Prema Kaadhal|Young romance|Bigg Boss|Parking
Kavin|Dada|Single father role|Bigg Boss|Star
Pradeep Ranganathan|Love Today|Phone-swap romance|Director turned hero|Dragon
Gautham Karthik|Kadal|Third-generation star|Fishing village|Devarattam
Vikram Prabhu|Kumki|Sivaji's grandson|Elephant|Taanakkaran
Udhayanidhi Stalin|Oru Kal Oru Kannadi|Hero turned politician|Deputy CM|Maamannan
Gautham Vasudev Menon|Vaaranam Aayiram|English-speaking cop films|Voice-over director|Leo
Arulnithi|Demonte Colony|Horror thrillers|CM's grandson|Mouna Guru
M. S. Bhaskar|Mozhi|Emotional comedy|Dubbing artist|Parking
Thalaivasal Vijay|Thevar Magan|Warm father roles|First film in his name|Kadhal Kottai
Manobala|Pithamagan|Thin comedian|Director too|Aranmanai
`, 'Tamil'),
  Kannada: parse(`
Dr. Rajkumar|Bangarada Manushya|"Annavru"|Singing|Kasturi Nivasa
Vishnuvardhan|Nagarahaavu|"Sahasa Simha"|Left-hand bangle|Apthamitra
Ambareesh|Antha|"Rebel Star"|Mandya|Chakravyuha
Shankar Nag|Accident|"Auto Raja"|Malgudi Days|Geetha
Ravichandran|Premaloka|"Crazy Star"|Roses|Ranadheera
Shiva Rajkumar|Om|"Hattrick Hero"|Machete|Jogi
Puneeth Rajkumar|Raajakumara|"Appu"|Charity|Milana
Yash|K.G.F|"Rocking Star"|Beard|Googly
Sudeep|Huchcha|"Kiccha"|Bigg Boss|Vikrant Rona
Darshan|Kariya|"Challenging Star"|Elephants|Kaatera
Upendra|A|"Real Star"|Weird films|Raktha Kanneeru
Ganesh|Mungaru Male|"Golden Star"|Rain|Gaalipata
Rakshit Shetty|Kirik Party|Friendly college hero|Dog|777 Charlie
Rishab Shetty|Kantara|Folk ritual performance|Coastal village|Garuda Gamana Vrishabha Vahana
Dhruva Sarja|Bharjari|"Action Prince"|Long dialogues|Pogaru
Sriimurali|Ugramm|"Roaring Star"|Quiet anger|Mufti
Duniya Vijay|Salaga|Street-fighter roles|Bodybuilding|Jungle Jackie
Ramesh Aravind|America America|Soft gentleman roles|Weekend TV show|Nammoora Mandara Hoove
Jaggesh|Eddelu Manjunatha|"Navarasa Nayaka"|Funny faces|Matha
Anant Nag|Mungaru Male|Natural acting|Elder brother|Godhi Banna Sadharana Mykattu
Kalyan Kumar|Belli Moda|Black-and-white hero|One of the "trimurti"|Natasarvabhowma
Udaykumar|Ratnagiri Rahasya|Loud villain|One of the "trimurti"|Bedara Kannappa
Narasimharaju|Nakkare Ade Swarga|Vintage comedy|Protruding teeth|Bedara Kannappa
Balakrishna|Bangarada Manushya|Comedian and villain|Built a studio|Gandhada Gudi
Dwarakish|Bhagyavantharu|Short comic producer|"Karnataka's Kulla"|Mayor Muthanna
Vajramuni|Sampathige Savaal|Terrifying villain|"Nata Bhayankara"|Mayura
Thoogudeepa Srinivas|Mayura|Villain|Darshan's father|Gandhada Gudi
Tiger Prabhakar|Huliya Haalina Mevu|Fierce action|Big cat nickname|Kiladi Jodi
Srinath|Manasa Sarovara|"Pranaya Raja"|TV game show|Shubhamangala
Lokesh|Kakana Kote|Natural acting|Srujan's father|Bhootayyana Maga Ayyu
Gangadhar|Gejje Pooje|70s gentleman hero|Politician|Sharapanjara
Rajesh|Kappu Bilupu|70s hero|Arjun's father-in-law|Belli Moda
Lohithaswa|Abhimanyu|Deep-voiced elder|Theatre|AK 47
Charan Raj|Prathighatana|Villain in many languages|Bangalore|Indrajeet
Devaraj|Lockup Death|"Dynamic Hero"|Father of Prajwal|Huliya
Shashikumar|Chaitrada Premanjali|90s dancer|Politician|Halunda Tavaru
Sai Kumar|Police Story|Angry inspector|Long shouting dialogue|Agni IPS
Avinash|Apthamitra|Priestly elder|Acharya|Dweepa
Kashinath|Anubhava|Bold comedies|Thick glasses|Avale Nanna Hendthi
S. Narayan|Chaitrada Premanjali|Director turned actor|Family dramas|Bhamaiah
Prakash Raj|Naanu Nanna Kanasu|Father and villain|Real name Rai|Nagamandala
Doddanna|Tayiya Madilalli|Heavyweight comedy|Sharp tongue|Jogayya
Sadhu Kokila|Mungaru Male|Comedy and music|Keyboard|Kirataka
Rangayana Raghu|Duniya|Rough comic acting|Theatre group|Suri
Bullet Prakash|Aithalakkadi|Heavy comedian|Royal Enfield|Mast Maja Maadi
Chikkanna|Raja Huli|Village comedy|Construction worker once|Upadhyaksha
Sharan|Rambo|Comedian turned hero|Shruthi's brother|Victory
Komal|Govindaya Namaha|Comedy lead|Jaggesh's brother|Kempe Gowda 2
Mithra|Raaga|Comedy|TV shows|Paris Pranaya
Tennis Krishna|Neelakanta|90s comedy|Sports in his name|Hendthigelthini
Karibasavaiah|Kotreshi Kanasu|Village comedy|Theatre|Ulta Palta
Mandya Ramesh|Janumada Jodi|Mysuru theatre comedian|Natana school|Super Star
Kuri Prathap|Majaa Talkies|TV comedy|Prank show|Huchcha Venkat
Srujan Lokesh|Majaa Talkies|TV host|Girija's son|Ellidde Illi Tanaka
Ravishankar|Kempe Gowda|Booming villain|"Aarmugam"|Victory
Sharath Lohitashwa|Dasavala|Thunder-voiced villain|Son of a veteran|Lucia
Achyuth Kumar|Kantara|Greedy elder roles|Village landlord|Lucia
Kishore|Kantara|Tough officer|Forest ranger|Ulidavaru Kandanthe
Pramod Shetty|Kantara|Rakshit's gang|Coastal actor|Kirik Party
Raj B. Shetty|Ondu Motteya Kathe|Coastal Mangaluru films|Baldness|Garuda Gamana Vrishabha Vahana
Sathish Ninasam|Lucia|Theatre to films|Dream pill|Ayogya
Dhananjay|Tagaru|"Daali"|Pushpa villain|Badava Rascal
Vasishta N. Simha|Mufti|Bass voice|Long beard|Tagaru
Prajwal Devaraj|Sixer|"Dynamic Prince"|Dynamic Hero's son|Gentleman
Vijay Raghavendra|Chinnari Mutha|National-award child actor|Bigg Boss first winner|Ninagagi
Srinagar Kitty|Savari|Offbeat romance|Bangalore area name|Sanju Weds Geetha
Prem|Nenapirali|"Lovely Star"|Romantic hero|Jothe Jotheyali
Loose Mada Yogesh|Duniya|Skinny youth|Nickname from first film|Sidlingu
Diganth|Manasaare|Handsome second lead|"Doodhpeda"|Gaalipata
Chiranjeevi Sarja|Vayuputra|Arjun's nephew|Died young|Aatagara
Chethan Kumar|Aa Dinagalu|Activist actor|Raised in America|Mynaa
Ajay Rao|Excuse Me|Soft romance|"Krishna" titles|Krishnan Love Story
Kishen Bilagali|Bigg Boss|Dancer|Dance reality shows|Dhruva
Nikhil Kumar|Jaguar|Politician's son|Former PM's grandson|Seetharama Kalyana
Abhishek Ambareesh|Amar|Rebel star's son|Sumalatha|Bad Manners
Vinod Raj|Dance Raja Dance|80s dancer|Leelavathi's son|College Hero
Raghavendra Rajkumar|Nanjundi Kalyana|Annavru family|Quarrelling wife comedy|Gajapathi Garvabhanga
Vinay Rajkumar|Siddhartha|Third-generation star|Annavru's grandson|Pepe
Yuva Rajkumar|Ekka|Newest from the Annavru family|Raghanna's son|Debut in 2024
Balu Nagendra|Kapata Nataka Paathradhaari|Small films|Auto driver|Huliraaya
Rishi|Operation Alamelamma|New-age comedy|Vegetable-market love|Kavaludaari
Danish Sait|Humble Politiciann Nograj|Prank calls|RCB "Mr. Nags"|French Biriyani
Aravinnd Iyer|Bheemasena Nalamaharaja|Kirik Party gang|Cook|Kahi
Darling Krishna|Love Mocktail|Real-life wife as heroine|Director-hero|Love Birds
Naveen Shankar|Gultoo|Cyber thriller|Data theft|Hoysala
Chandan Shetty|Karabuu|Rapper|Bigg Boss|Eltu Muttha
H. G. Dattatreya|Mussanje Maathu|Grandfather roles|Air Force|Kairoo
Girish Karnad|Samskara|Writer and actor|Jnanpith|Malgudi Days
K. S. Ashwath|Nagarahaavu|Ideal teacher and father|Chamayya Meshtru|Kasturi Nivasa
Shivaram|Nagarahaavu|Small comic roles|Ayyappa devotee|Gejje Pooje
Umesh|Guru Shishyaru|Comedy with theatre roots|"Ayyo"|Golmaal Radhakrishna
Mukhyamantri Chandru|Golmaal Radhakrishna|Chief minister stage role|700 shows|Gowri Ganesha
Dheerendra Gopal|Naga Devathe|Comic villain|Stage plays|Bhanda Nanna Ganda
Sudheer|Ondanondu Kaladalli|Villain|Tharun's father|Jeevana Chaitra
Tharun Sudhir|Excuse Me|Actor turned director|Made Roberrt|Galate
Sundar Krishna Urs|Ondanondu Kaladalli|Warrior and villain|Theatre|Sangliyana
Arjun Sarja|Prathap|Action king|Hanuman temple|Sri Manjunatha
Naveen Krishna|Kadamba|Srinivasa Murthy's son|Writer too|Dhimaku
Srinivasa Murthy|Bhakta Siriyala|Noble elder roles|Mythological parts|Halunda Tavaru
Ramakrishna|Sharapanjara|70s soft hero|Puttanna's regular|Manasa Sarovara
Sunder Raj|Naagini|Soft comic roles|Meghana's father|Matha
Jai Jagadish|Bandhana|Rich villain|Producer|Gaali Maathu
Ramkumar|Sneha Loka|90s romance|Rajkumar's son-in-law|Habba
Sunil|Belli Kalungura|90s lover boy|Died in a car crash|Shruthi
Abhijeeth|College Hero|90s hero|TV serials|Samrat
`, 'Kannada'),
};

const HEROINES: Record<Industry, EveryoneCard[]> = {
  Telugu: parse(`
Savitri|Mayabazar|"Mahanati"|Tear from one eye|Devadasu
Jamuna|Missamma|Proud Satyabhama roles|Classic era|Gundamma Katha
Anjali Devi|Lava Kusa|Playing Sita|Producer|Suvarna Sundari
Bhanumathi|Malliswari|Singer, director and star|Bold attitude|Batasari
Krishna Kumari|Bharya Bharthalu|60s glamour|Sowcar's sister|Pelli Kanuka
Sowcar Janaki|Shavukaru|Got her name from her first film|Elder sister role|Dr. Chakravarthy
Vanisri|Prema Nagar|Fancy hairstyles|Jeevana Jyothi|Dasara Bullodu
Sharada|Manushulu Marali|Three national awards|Tragedy roles|Balipeetam
Kanchana|Arjun Reddy|60s star turned grandmother|Air hostess once|Kalyana Mandapam
Vijaya Nirmala|Meena|Woman director record|Superstar Krishna's wife|Tatamma Kala
Jayalalithaa|Gudachari 116|Later a chief minister|"Amma"|Kathanayakuni Katha
Jayasudha|Jyothi|"Sahaja Nati"|Mother roles|Bommarillu
Jaya Prada|Sagara Sangamam|Classical beauty|Politician|Siri Siri Muvva
Sridevi|Kshana Kshanam|"First female superstar"|Angel in white|Jagadeka Veerudu Athiloka Sundari
Vijayashanti|Osey Ramulamma|"Lady Amitabh"|Police uniform|Karthavyam
Radhika|Swati Mutyam|Widow with a son|TV serials|Nyayam Kavali
Radha|Yamudiki Mogudu|80s dancer|Sister of Ambika|Jebu Donga
Suhasini|Swathi|Emotional roles|Mani Ratnam's wife|Pellaina Kothalo
Bhanupriya|Sitaara|Kuchipudi dance|Big eyes|Swarna Kamalam
Revathi|Preminchu Pelladu|Bubbly neighbour|Director too|Ankuram
Rajani|Aha Naa Pellanta|80s comedy love stories|Rajendra Prasad's pair|Seetharama Kalyanam
Amala|Shiva|College love|Animal welfare|Nirnayam
Girija|Geethanjali|One iconic love story|"Lechipodama"|Vandanam
Meena|Chanti|90s family roles|Child artist|Drushyam
Roja|Mutha Mestri|90s dance numbers|Minister, comedy-show judge|Bhairava Dweepam
Soundarya|Pavitra Bandham|Sari-clad favourite|Plane crash|Raja
Ramya Krishnan|Baahubali|Queen mother|"Naa maate shasanam"|Annamayya
Nagma|Gharana Mogudu|90s glamour|Politician|Allari Alludu
Ramba|Aa Okkati Adakku|90s glamour|Heavenly dancer's name|Hitler
Simran|Kalisundam Raa|Waist-swaying dance|Punjabi|Narasimha Naidu
Sakshi Shivanand|Master|90s smile|Mumbai girl|Seetharama Raju
Anjala Zaveri|Preminchukundam Raa|Rayalaseema love story|Blue eyes|Choodalani Vundi
Sonali Bendre|Murari|Sweet smile|Cancer survivor|Manmadhudu
Laya|Swayamvaram|Homely lead|Vijayawada girl|Preminchu
Sneha|Sri Ramadasu|Laughing beauty|Traditional saris|Radha Gopalam
Bhumika|Kushi|Bubbly college girl|Waist scene|Missamma
Aarthi Agarwal|Nuvvu Naaku Nachav|2000s charm|American|Vasantam
Rakshita|Idiot|"Cop's daughter" love|Puri films|Sivamani
Sada|Jayam|"Vellavayya vellu"|Half sari|Aparichitudu
Trisha|Varsham|Rain songs|Silver anklet|Athadu
Asin|Amma Nanna O Tamila Ammayi|Dubs in every language|Left films after marriage|Gharshana
Shriya Saran|Santosham|Graceful dance|Long career|Chatrapathi
Genelia|Bommarillu|"Ha-Ha Hasini"|Ice cream|Dhee
Ileana|Pokiri|Slim-waist fashion|Goa|Jalsa
Kajal Aggarwal|Magadheera|Princess Mitravinda|Big eyes|Businessman
Anushka Shetty|Arundhati|Warrior queen roles|"Jejamma"|Rudhramadevi
Tamannaah|Baahubali|"Milky beauty"|Dance|100% Love
Nayanthara|Sri Rama Rajyam|"Lady superstar"|Playing Sita|Simha
Charmy Kaur|Mantra|Horror hit|Producer with Puri|Anukokunda Oka Roju
Samantha|Ye Maaya Chesave|"Jessie"|Myositis|Eega
Nithya Menen|Ala Modalaindi|Sings her own songs|Curly hair|Ishq
Shruti Haasan|Gabbar Singh|Singer and star|Kamal's daughter|Race Gurram
Rakul Preet Singh|Sarrainodu|Gym lover|Golf|Nannaku Prematho
Regina Cassandra|Pilla Nuvvu Leni Jeevitham|Energetic roles|Chennai|Subramanyam for Sale
Lavanya Tripathi|Andala Rakshasi|Quiet charm|Varun Tej|Bhale Bhale Magadivoy
Pranitha Subhash|Attarintiki Daredi|Second sister|"Bapu gari bomma"|Rabhasa
Hansika Motwani|Desamuduru|Child star grown up|Sanyasi girl|Kandireega
Anjali|Seethamma Vakitlo Sirimalle Chettu|Homely Godavari girl|"Seetha"|Geethanjali
Swathi Reddy|Ashta Chamma|TV host first|"Colours"|Karthikeya
Eesha Rebba|Ami Thumi|Telugu-girl lead|Warangal|Aravinda Sametha Veera Raghava
Keerthy Suresh|Mahanati|Biopic queen|National award|Nenu Sailaja
Sai Pallavi|Fidaa|Natural face, great dance|Doctor|Love Story
Pooja Hegde|Ala Vaikunthapurramuloo|Long legs|"Butta Bomma"|Maharshi
Rashmika Mandanna|Geetha Govindam|"National crush"|Srivalli|Pushpa
Anupama Parameswaran|Shatamanam Bhavati|Curly hair|Kerala|Karthikeya 2
Nivetha Thomas|Ninnu Kori|Child artist|Deep voice|Vakeel Saab
Nivetha Pethuraj|Chitralahari|Racing cars|Madurai|Paagal
Mehreen Pirzada|F2: Fun and Frustration|"Honey is the best"|Punjab|Krishna Gaadi Veera Prema Gaadha
Raashii Khanna|Oohalu Gusagusalade|Dimples|Delhi|Jai Lava Kusa
Kiara Advani|Bharat Ane Nenu|Chief minister's love|Married Sidharth|Vinaya Vidheya Rama
Krithi Shetty|Uppena|Debut as a teenager|"Bebamma"|Bangarraju
Sreeleela|Dhamaka|Lightning dance|Studying medicine|Guntur Kaaram
Mrunal Thakur|Sita Ramam|Princess in disguise|TV serial start|Hi Nanna
Meenakshi Chaudhary|Lucky Baskhar|Miss India runner-up|Dentist|Sankranthiki Vasthunam
Samyuktha|Virupaksha|Spooky village|Kerala|Bheemla Nayak
Vaishnavi Chaitanya|Baby|YouTube to films|Love triangle|Love Me
Faria Abdullah|Jathi Ratnalu|Very tall|"Chitti"|Ravanasura
Priyanka Mohan|Nani's Gang Leader|Soft smile|Bengaluru|OG
Shraddha Srinath|Jersey|Lawyer in real life|Wife Sarah|HIT: The Third Case
Aditi Rao Hydari|Sammohanam|Royal family|Walk in Heeramandi|V
Ritu Varma|Pelli Choopulu|Food truck|Hyderabad engineer|Varudu Kaavalenu
Shalini Pandey|Arjun Reddy|Medical student|"Preethi"|118
Payal Rajput|RX 100|Shocking twist lover|Punjab|Mangalavaaram
Nabha Natesh|iSmart Shankar|Warangal slang|Curly hair|Nannu Dochukunduvate
Nidhhi Agerwal|iSmart Shankar|Dance|Hyderabad-born|Hari Hara Veera Mallu
Catherine Tresa|Sarrainodu|MLA role|"MLA, you are a mass"|Iddarammayilatho
Rashi|Subhakankshalu|90s village beauty|Villain in Nijam|Gokulamlo Seeta
Sanghavi|Sindhooram|90s lead|Mysore|Samarasimha Reddy
Indraja|Yamaleela|90s lead|Comedy-show judge|Amma Donga
Aamani|Subhalagnam|Wife who sells her husband|Greed|Mister Pellam
Yamuna|Mouna Poratam|TV serials|Real-life court story|Mamagaru
Kovai Sarala|Ori Nee Prema Bangaram Kaanu|Comedy queen|Pair with Brahmanandam|Sandade Sandadi
Rama Prabha|Gundamma Katha|Old-time comedy|Pair with Rajababu|Chantabbai
Suryakantham|Gundamma Katha|Fierce mother-in-law|Loud voice|Todi Kodallu
Hema|Murari|Comedy side roles|Bigg Boss|Athadu
Pragathi|Badri|Modern mother roles|Gym videos|F2: Fun and Frustration
Silk Smitha|Khaidi No. 786|Item songs|"The Dirty Picture"|Moondram Pirai
Jyothi Lakshmi|Seetharama Swamy|70s club dances|Vamp|Pilla Zamindar
Hamsa Nandini|Mirchi|Item songs|Cancer survivor|Attarintiki Daredi
Anasuya Bharadwaj|Rangasthalam|TV host|"Rangammatta"|Pushpa
Rashmi Gautam|Guntur Talkies|Comedy-show host|"Jabardasth"|Anthaku Minchi
Sri Divya|Bus Stop|Village girl next door|Child artist|Mallela Theeram Lo Sirimalle Puvvu
Ananya Nagalla|Vakeel Saab|One of three girls|Mallesham's wife|Pottel
Sreemukhi|Julayi|Loud TV host|Bigg Boss runner-up|Crazy Uncles
`, 'Telugu'),
  Hindi: parse(`
Nargis|Mother India|Strong mother role|Plough on shoulder|Awaara
Madhubala|Mughal-E-Azam|"Venus of the screen"|Hole in the heart|Chalti Ka Naam Gaadi
Meena Kumari|Pakeezah|"Tragedy Queen"|Beautiful feet dialogue|Sahib Bibi Aur Ghulam
Nutan|Bandini|Natural acting|Kajol's aunt|Sujata
Waheeda Rehman|Guide|Classical dance|"Aaj phir jeene ki"|Pyaasa
Vyjayanthimala|Sangam|Dancer from the south|Chandramukhi|Madhumati
Suraiya|Anmol Ghadi|Singer-star|Dev Anand love|Mirza Ghalib
Sadhana|Mera Saaya|Famous fringe haircut|"Jhumka gira re"|Woh Kaun Thi?
Asha Parekh|Teesri Manzil|60s hit machine|Never married|Kati Patang
Sharmila Tagore|Aradhana|Dimples and bouffant|Bikini cover|Amar Prem
Saira Banu|Padosan|60s charm|Dilip Kumar's wife|Junglee
Mala Sinha|Pyaasa|60s drama|Nepal-origin|Dhool Ka Phool
Nanda|Jab Jab Phool Khile|Sweet sister roles|Kashmir boatman love|Gumnaam
Mumtaz|Do Raaste|Rajesh Khanna's pair|Tight orange sari|Khilona
Hema Malini|Sholay|"Dream Girl"|Tonga driver|Seeta Aur Geeta
Rekha|Umrao Jaan|Kanjeevaram saris and sindoor|Timeless mystery|Silsila
Jaya Bachchan|Guddi|Girl-next-door turned MP|Angry at paparazzi|Kabhi Khushi Kabhie Gham
Zeenat Aman|Hare Rama Hare Krishna|Western style|"Dum Maro Dum"|Qurbani
Parveen Babi|Deewaar|70s glamour|Time magazine cover|Amar Akbar Anthony
Neetu Singh|Khel Khel Mein|Bubbly 70s girl|Ranbir's mother|Amar Akbar Anthony
Dimple Kapadia|Bobby|Teen debut|Polka-dot top|Dil Chahta Hai
Rakhee|Karan Arjun|Waiting mother|"Mere bete aayenge"|Kabhi Kabhie
Smita Patil|Mirch Masala|Art cinema|Prateik's mother|Bhumika
Shabana Azmi|Arth|Art cinema|Poet's daughter|Masoom
Helen|Don|Cabaret queen|Salman's stepmother|Sholay
Tanuja|Haathi Mere Saathi|Carefree roles|Kajol's mother|Jewel Thief
Moushumi Chatterjee|Roti Kapada Aur Makaan|70s smile|Bengali|Angoor
Poonam Dhillon|Noorie|80s sweet roles|Miss India|Sohni Mahiwal
Padmini Kolhapure|Prem Rog|Teen star of the 80s|Widow remarriage|Insaf Ka Tarazu
Meenakshi Seshadri|Damini|Classical dancer|Holi courtroom drama|Hero
Sridevi|Mr. India|"Hawa Hawai"|Dance and comedy|English Vinglish
Madhuri Dixit|Tezaab|"Dhak Dhak" smile|"Ek Do Teen"|Hum Aapke Hain Koun..!
Juhi Chawla|Qayamat Se Qayamat Tak|Bubbly laugh|IPL team owner|Darr
Neelam Kothari|Ilzaam|Pair with Govinda|Jewellery|Khudgarz
Farah|Naseeb Apna Apna|80s lead|Tabu's sister|Love 86
Kimi Katkar|Hum|"Jumma Chumma"|Jungle hero's lady|Tarzan
Divya Bharti|Deewana|Died at nineteen|"Saat Samundar"|Shola Aur Shabnam
Raveena Tandon|Mohra|Yellow sari in rain|"Tip Tip"|Dulhe Raja
Karisma Kapoor|Raja Hindustani|90s dance|Blue eyes|Dil To Pagal Hai
Kajol|Dilwale Dulhania Le Jayenge|Joined eyebrows|"Simran"|Baazigar
Manisha Koirala|Dil Se..|Nepal|Cancer survivor|Bombay
Urmila Matondkar|Rangeela|Skirt dance|RGV films|Satya
Tabu|Andhadhun|Mysterious roles|Hyderabad|Drishyam
Shilpa Shetty|Baazigar|Yoga|Big Brother winner|Dhadkan
Sonali Bendre|Sarfarosh|Gentle beauty|Cancer survivor|Hum Saath-Saath Hain
Twinkle Khanna|Barsaat|Funny columnist|Akshay's wife|Mela
Mamta Kulkarni|Karan Arjun|90s glamour|Became a nun|Sabse Bada Khiladi
Pooja Bhatt|Dil Hai Ke Manta Nahin|Runaway bride|Mahesh's daughter|Sadak
Ayesha Jhulka|Jo Jeeta Wohi Sikandar|Sweet friend|"Pehla Nasha"|Khiladi
Mahima Chaudhry|Pardes|"Meri Mehbooba"|Village girl abroad|Dhadkan
Preity Zinta|Kal Ho Naa Ho|Dimples|Punjab cricket team|Veer-Zaara
Rani Mukerji|Kuch Kuch Hota Hai|Husky voice|"Tina"|Black
Aishwarya Rai|Devdas|Miss World|Green eyes|Jodhaa Akbar
Sushmita Sen|Main Hoon Na|Miss Universe|Chemistry teacher|Biwi No.1
Lara Dutta|No Entry|Miss Universe|Tennis husband|Housefull
Priyanka Chopra|Fashion|Went to Hollywood|Nick Jonas|Barfi!
Bipasha Basu|Raaz|Horror queen|Bengali|Jism
Kareena Kapoor|Jab We Met|"Geet"|Taimur|3 Idiots
Ameesha Patel|Kaho Naa... Pyaar Hai|Two blockbuster start|"Sakina"|Gadar
Esha Deol|Dhoom|Bike film|Dream Girl's daughter|Yuva
Diya Mirza|Rehnaa Hai Terre Dil Mein|Environment lover|Miss Asia Pacific|Sanju
Vidya Balan|The Dirty Picture|Saris|"Ooh la la"|Kahaani
Katrina Kaif|Ek Tha Tiger|Perfect dance|"Sheila"|Zindagi Na Milegi Dobara
Deepika Padukone|Om Shanti Om|Badminton family|Dimples|Padmaavat
Anushka Sharma|Rab Ne Bana Di Jodi|Producer|Virat Kohli|PK
Sonam Kapoor|Neerja|Fashion icon|Air hostess role|Raanjhanaa
Sonakshi Sinha|Dabangg|"Thappad se darr nahi lagta"|Shotgun's daughter|Lootera
Kangana Ranaut|Queen|Outspoken|Honeymoon alone|Tanu Weds Manu
Jacqueline Fernandez|Kick|Sri Lanka|"Chittiyaan Kalaiyaan"|Race 2
Alia Bhatt|Gangubai Kathiawadi|Young powerhouse|Raha's mother|Highway
Shraddha Kapoor|Stree|Shy smile|Villain's daughter|Aashiqui 2
Parineeti Chopra|Ishaqzaade|Chatty roles|Married a politician|Hasee Toh Phasee
Kriti Sanon|Mimi|Tall engineer|Surrogate mother|Bareilly Ki Barfi
Taapsee Pannu|Pink|Fearless roles|Curly hair|Thappad
Bhumi Pednekar|Dum Laga Ke Haisha|Gained weight for debut|Small-town wife|Toilet: Ek Prem Katha
Yami Gautam|Vicky Donor|Face cream ad|Army office role|Uri: The Surgical Strike
Kiara Advani|Kabir Singh|"Preeti"|Married Sidharth|Shershaah
Disha Patani|M.S. Dhoni: The Untold Story|Fitness|Calvin ads|Malang
Janhvi Kapoor|Dhadak|Star's elder daughter|Sridevi|Mili
Sara Ali Khan|Kedarnath|Shayari and "Namaste"|Lost weight|Simmba
Ananya Panday|Student of the Year 2|Gen Z star|"Struggle" interview|Kho Gaye Hum Kahan
Triptii Dimri|Animal|"Bhabhi 2"|Overnight crush|Bulbbul
Nushrratt Bharuccha|Pyaar Ka Punchnama|Selfish girlfriend role|Kartik films|Sonu Ke Titu Ki Sweety
Huma Qureshi|Gangs of Wasseypur|Delhi girl|Maharani|Jolly LLB 2
Radhika Apte|Andhadhun|Netflix favourite|Pune theatre|Pad Man
Nimrat Kaur|The Lunchbox|Tiffin film|Chocolate ad|Airlift
Konkona Sen Sharma|Page 3|Indie acting|Aparna's daughter|Wake Up Sid
Nora Fatehi|Street Dancer 3D|Belly dance|"Dilbar"|Batla House
Malaika Arora|Dil Se..|Item songs|Dancing on a train|Dabangg
Sunny Leone|Ragini MMS 2|"Baby Doll"|Canada|Jism 2
Neha Dhupia|Singh Is Kinng|Miss India|Podcast host|Julie
Amrita Rao|Vivah|Simple village bride|"Jal lijiye"|Main Hoon Na
Ayesha Takia|Wanted|Sweet side role|Magic car|Dor
Genelia D'Souza|Jaane Tu... Ya Jaane Na|Bubbly|Riteish's wife|Tere Naal Love Ho Gaya
Asin|Ghajini|Air-hostess look, chatty|South star|Ready
Mrunal Thakur|Super 30|TV start|"Kumkum" serial|Jersey
Fatima Sana Shaikh|Dangal|Elder wrestler sister|Child artist|Ludo
Sanya Malhotra|Dangal|Younger wrestler sister|Curly hair|Badhaai Ho
Aruna Irani|Beta|Scheming stepmother|Dancer too|Caravan
Nirupa Roy|Deewaar|Crying mother|"Maa"|Amar Akbar Anthony
Lalita Pawar|Anari|Cruel mother-in-law|One small eye|Shree 420
Bindu|Kati Patang|70s vamp|"Mona darling"|Hum Aapke Hain Koun..!
Farida Jalal|Dilwale Dulhania Le Jayenge|Sweet mother|"Lajjo"|Kuch Kuch Hota Hai
Archana Puran Singh|Kuch Kuch Hota Hai|Loud laugh|"Miss Braganza"|Mohabbatein
`, 'Hindi'),
  English: parse(`
Marilyn Monroe|Some Like It Hot|Blonde bombshell|White dress blowing up|The Seven Year Itch
Audrey Hepburn|Breakfast at Tiffany's|Elegance|Little black dress|Roman Holiday
Elizabeth Taylor|Cleopatra|Violet eyes|Eight marriages|Who's Afraid of Virginia Woolf?
Grace Kelly|Rear Window|Hollywood to palace|Princess of Monaco|High Noon
Ingrid Bergman|Casablanca|Swedish classic star|"Play it, Sam"|Notorious
Vivien Leigh|Gone with the Wind|Southern belle|Scarlett|A Streetcar Named Desire
Judy Garland|The Wizard of Oz|Singing child star|Ruby slippers|A Star Is Born
Julie Andrews|The Sound of Music|Singing nanny|Hills|Mary Poppins
Sophia Loren|Two Women|Italian legend|Oscar in Italian|Marriage Italian Style
Meryl Streep|The Devil Wears Prada|Most Oscar nominations|Fashion boss|Mamma Mia!
Julia Roberts|Pretty Woman|Huge smile|Red gown|Notting Hill
Angelina Jolie|Maleficent|Full lips|Tomb raider|Mr. & Mrs. Smith
Jennifer Aniston|Marley & Me|Famous haircut|Rachel|Just Go with It
Sandra Bullock|Gravity|America's sweetheart|Runaway bus|Miss Congeniality
Scarlett Johansson|The Avengers|Spy in black|Widow|Lucy
Kate Winslet|Titanic|English rose|Rose on the ship|The Reader
Emma Watson|Harry Potter|Smart witch|Hermione|Beauty and the Beast
Emma Stone|La La Land|Red hair, husky voice|Yellow dress|Poor Things
Jennifer Lawrence|The Hunger Games|Archer girl|Tripping at the Oscars|Silver Linings Playbook
Anne Hathaway|The Princess Diaries|Royal makeover|Shakespeare's wife shares her name|Les Misérables
Natalie Portman|Black Swan|Ballet madness|Queen Amidala|Thor
Margot Robbie|Barbie|Australian blonde|Harley Quinn|The Wolf of Wall Street
Gal Gadot|Wonder Woman|Israeli warrior|Golden lasso|Fast & Furious
Zendaya|Dune|Tall fashion star|MJ|Spider-Man: Homecoming
Charlize Theron|Mad Max: Fury Road|South African|Shaved head|Monster
Nicole Kidman|Moulin Rouge!|Tall Australian redhead|Tom Cruise's ex|The Others
Cate Blanchett|Lord of the Rings|Australian class|Elf queen|Blue Jasmine
Halle Berry|Monster's Ball|First Black Best Actress|Storm|Catwoman
Cameron Diaz|The Mask|Big smile|Princess Fiona's voice|Charlie's Angels
Drew Barrymore|E.T. the Extra-Terrestrial|Child star|Talk show|50 First Dates
Reese Witherspoon|Legally Blonde|Pink lawyer|Book club|Walk the Line
Keira Knightley|Pirates of the Caribbean|British period films|Corset|Pride & Prejudice
Kristen Stewart|Twilight|Expressionless jokes|Bella|Spencer
Megan Fox|Transformers|Car-bonnet scene|Blue eyes|Jennifer's Body
Jessica Alba|Fantastic Four|Invisible lady|Baby-products company|Sin City
Salma Hayek|Frida|Mexican star|Snake dance|Desperado
Penélope Cruz|Vicky Cristina Barcelona|Spanish star|Javier Bardem|Volver
Jennifer Lopez|Anaconda|Singer-dancer|Green Versace dress|Maid in Manhattan
Lady Gaga|A Star Is Born|Singer turned star|"Shallow"|House of Gucci
Jodie Foster|The Silence of the Lambs|Young FBI trainee|Child star|Taxi Driver
Sigourney Weaver|Alien|Space survivor|Ripley|Avatar
Linda Hamilton|The Terminator|Muscular mother|Sarah Connor|Dante's Peak
Carrie Fisher|Star Wars|Space princess|Side-bun hair|When Harry Met Sally...
Uma Thurman|Kill Bill|Yellow suit, sword|The Bride|Pulp Fiction
Demi Moore|Ghost|Pottery wheel|Bruce Willis's ex|The Substance
Whoopi Goldberg|Sister Act|Funny fake nun|Psychic|Ghost
Goldie Hawn|Private Benjamin|80s comedy|Kate Hudson's mother|Overboard
Kate Hudson|How to Lose a Guy in 10 Days|Rom-coms|Yellow gown|Almost Famous
Meg Ryan|When Harry Met Sally...|90s rom-com queen|Restaurant scene|Sleepless in Seattle
Michelle Pfeiffer|Batman Returns|80s beauty|Catsuit|Scarface
Glenn Close|Fatal Attraction|Scary lover|Dalmatian coat|101 Dalmatians
Helen Mirren|The Queen|Royal roles|Dame|RED
Judi Dench|Skyfall|Bond's boss|"M"|Shakespeare in Love
Maggie Smith|Harry Potter|Sharp tongue|Professor McGonagall|Sister Act
Helena Bonham Carter|Harry Potter|Wild hair|Bellatrix|Fight Club
Emily Blunt|A Quiet Place|British wit|Silence|Oppenheimer
Amy Adams|Enchanted|Princess in New York|Lois Lane|Arrival
Rachel McAdams|The Notebook|Romance in the rain|Regina George|Mean Girls
Lindsay Lohan|Mean Girls|Red-haired teen star|Twins who swap|The Parent Trap
Anya Taylor-Joy|Furiosa|Wide-set eyes|Chess series|Split
Florence Pugh|Midsommar|British rising star|Flower crown|Little Women
Saoirse Ronan|Lady Bird|Irish|Hard-to-say name|Little Women
Sydney Sweeney|Anyone but You|Euphoria|Jeans ad|The Housemaid
Millie Bobby Brown|Enola Holmes|Shaved-head psychic|Eleven|Damsel
Dakota Johnson|Fifty Shades of Grey|Shy secretary-type role|Bangs|Madame Web
Mila Kunis|Black Swan|Ashton's wife|Big eyes|Ted
Zoe Saldaña|Avatar|Blue and green aliens|Neytiri|Guardians of the Galaxy
Elizabeth Olsen|WandaVision|Scarlet magic|Twin sisters|Avengers: Age of Ultron
Brie Larson|Captain Marvel|Glowing hero|Locked in a room|Room
Karen Gillan|Guardians of the Galaxy|Blue bald alien|Scottish|Jumanji
Tessa Thompson|Thor: Ragnarok|Warrior on a winged horse|Valkyrie|Creed
Lupita Nyong'o|12 Years a Slave|Kenyan|Wakanda spy|Us
Viola Davis|The Help|Powerful tears|EGOT|The Woman King
Octavia Spencer|The Help|Pie scene|NASA mathematician|Hidden Figures
Queen Latifah|Chicago|Rapper turned star|Mammoth voice|Hairspray
Michelle Yeoh|Everything Everywhere All at Once|Malaysian martial artist|Hot-dog fingers|Crouching Tiger, Hidden Dragon
Lucy Liu|Charlie's Angels|Fighter in heels|Snow sword duel|Kill Bill
Milla Jovovich|Resident Evil|Zombie killer|Alice|The Fifth Element
Kate Beckinsale|Underworld|Vampire in leather|Black latex|Pearl Harbor
Eva Green|Casino Royale|French mystery|Vesper|Dark Shadows
Ana de Armas|Knives Out|Cuban|Played Marilyn|Blade Runner 2049
Léa Seydoux|Spectre|French Bond girl|Blue hair|No Time to Die
Halle Bailey|The Little Mermaid|Singer|Mermaid|The Color Purple
Rachel Zegler|West Side Story|Young singer|Snowy princess|Snow White
Blake Lively|The Age of Adaline|Gossip|Ryan Reynolds's wife|It Ends with Us
Eva Mendes|Hitch|Cuban-American|Ryan Gosling's partner|2 Fast 2 Furious
Rebel Wilson|Pitch Perfect|Australian comedy|Fat Amy|Bridesmaids
Melissa McCarthy|Bridesmaids|Loud comedy|Sookie|Spy
Anna Kendrick|Pitch Perfect|Cup song|Tiny singer|Twilight
Amanda Seyfried|Mamma Mia!|Singing bride|Big eyes|The Housemaid
Hilary Swank|Million Dollar Baby|Boxer|Two Oscars|Boys Don't Cry
Frances McDormand|Fargo|No-make-up acting|Van life|Nomadland
Marion Cotillard|Inception|French|Edith Piaf|La Vie en Rose
Rosamund Pike|Gone Girl|Icy wife|Missing|Pride & Prejudice
Rebecca Ferguson|Mission: Impossible – Rogue Nation|Swedish|Yellow gown opera|Dune
Michelle Rodriguez|The Fast and the Furious|Tough driver|Letty|Avatar
Jenna Ortega|Scream|Dark humour|Wednesday|Beetlejuice Beetlejuice
Dakota Fanning|War of the Worlds|Screaming child star|Elder of two sisters|I Am Sam
Emma Thompson|Nanny McPhee|British wit|Warts|Love Actually
Barbra Streisand|Funny Girl|Singer-star|Famous nose|The Way We Were
Winona Ryder|Beetlejuice|90s goth girl|Stranger mother|Edward Scissorhands
Ariana Grande|Wicked|Pop star|Pink good witch|Don't Look Up
Cynthia Erivo|Wicked|Big voice|Green skin|Harriet
`, 'English'),
  Tamil: parse(`
Padmini|Thillana Mohanambal|Bharatanatyam star|Travancore sisters|Vietnam Veedu
Saroja Devi|Enga Veettu Pillai|"Kannadathu Paingili"|Sweet lisp|Anbe Vaa
Jayalalithaa|Aayirathil Oruvan|Later a chief minister|"Amma"|Adimai Penn
K. R. Vijaya|Karpagam|"Punnagai Arasi"|Smile, goddess roles|Iru Malargal
Savitri|Navarathri|"Nadigaiyar Thilagam"|Gemini's wife|Pasamalar
Devika|Nenjil Or Aalayam|60s romance|Kanaka's mother|Aandavan Kattalai
Vennira Aadai Nirmala|Iru Kodugal|Classical dancer|White dress|Lakshmi Kalyanam
Lakshmi|Sila Nerangalil Sila Manithargal|National award|TV talk host|Samsaram Adhu Minsaram
Manorama|Thillana Mohanambal|"Aachi"|Over a thousand films|Chinna Gounder
Sowcar Janaki|Ethir Neechal|Comedy and tears|Film name as title|Thillu Mullu
Sripriya|Aval Appadithan|70s bold lead|Snake revenge film|Neeya?
Sujatha|Aval Oru Thodar Kathai|Sad serious roles|K. Balachander|Annakili
Sridevi|Moondram Pirai|Childlike memory-loss role|Swing and train climax|16 Vayathinile
Radhika|Kizhakke Pogum Rail|Village debut|TV serial "Chithi"|Sippikkul Muthu
Radha|Alaigal Oivathillai|80s star|Sister of Ambika|Muthal Mariyathai
Ambika|Kakki Sattai|80s star|Elder sister of Radha|Sakalakala Vallavan
Revathi|Mouna Ragam|Unwilling bride|Rain dance|Mann Vasanai
Suhasini|Nenjathai Killathe|Running girl|Mani Ratnam's wife|Sindhu Bhairavi
Nadhiya|Poove Poochudava|80s fashion trend|Earrings named after her|M. Kumaran S/O Mahalakshmi
Amala|Mella Thirandhathu Kadhavu|Veiled girl|Red Cross and animals|Agni Natchathiram
Khushbu|Chinna Thambi|Temple built by fans|Soft idli named after her|Annamalai
Gautami|Thevar Magan|Modern girlfriend|Kamal's ex-partner|Guru Sishyan
Bhanupriya|Aararo Aariraro|Classical dancer|Big eyes|Azhagan
Shobana|Thalapathi|Bharatanatyam|"Manichitrathazhu"|Idhu Namma Aalu
Kanaka|Karakattakkaran|Village dancer|Pot on head|Adhisaya Piravi
Meena|Muthu|"Thillana Thillana"|Big eyes|Yejaman
Roja|Chembaruthi|90s lead|Politician in Andhra|Unnidathil Ennai Koduthen
Ramya Krishnan|Padayappa|Proud villain|"Neelambari"|Baahubali
Soundarya|Arunachalam|Gentle beauty|Plane crash|Padayappa
Nagma|Baashha|"Style style thaan"|Politician|Kadhalan
Rambha|Ullathai Allitha|90s glamour|"Azhagiya Laila"|Arunachalam
Devayani|Kadhal Kottai|Letters-only love|Homely|Suryavamsam
Simran|Vaali|"Idupazhagi"|Dance|Kannathil Muthamittal
Jyothika|Chandramukhi|Expressive eyes|Suriya's wife|Mozhi
Shalini|Alaipayuthey|"Baby" child star|Ajith's wife|Kadhalukku Mariyadhai
Laila|Pithamagan|Bubbly laugh|Hiccuping giggle|Dhill
Sneha|Autograph|"Punnagai Ilavarasi"|"Ovvoru Pookkalume"|Aanandham
Kiran Rathod|Gemini|"O Podu"|2000s glamour|Jaipur
Asin|Ghajini|"Kalpana"|Ad model with big lies|Pokkiri
Trisha|Ghilli|Forever young|"Jessie"|96
Sadha|Anniyan|"Iyengaaru Veetu"|Shy girl|Jayam
Shriya Saran|Sivaji|Tamil Selvi|Dance|Mazhai
Bhavana|Chithiram Pesuthadi|Kerala star|Comeback|Veyil
Sandhya|Kadhal|School girl elopes|National-award debut|Dishyum
Priyamani|Paruthiveeran|National award|Village tragedy|Raavanan
Padmapriya|Thavamai Thavamirundhu|Malayalam too|Village wife|Mirugam
Meera Jasmine|Run|"Kadhal Pisase"|Kerala star|Sandakozhi
Nayanthara|Raja Rani|"Lady superstar"|Vignesh Shivan|Aramm
Namitha|Vyapari|"Hi machaan"|Tall and glamorous|Billa
Sherin|Thulluvadho Ilamai|Teen love debut|Bigg Boss|Whistle
Tamannaah|Paiyaa|Long car ride|Fair skin|Ayan
Anushka Shetty|Singam|Tall|Sword queen|Deiva Thirumagal
Kajal Aggarwal|Thuppakki|Boxer girlfriend|Big eyes|Maari
Samantha|Neethaane En Ponvasantham|"Nithya"|Myositis|Kaththi
Anjali|Angaadi Theru|T. Nagar shop girl|Village natural|Engaeyum Eppothum
Amala Paul|Mynaa|Forest bus tragedy|Bold roles|Aadai
Hansika Motwani|Oru Kal Oru Kannadi|"Chinna Kushboo"|Child star|Velayudham
Lakshmi Menon|Kumki|School-age heroine|Elephant film|Sundara Pandian
Sri Divya|Varuthapadatha Valibar Sangam|"Oodha Colour Ribbon"|Half sari|Kaaki Sattai
Nazriya Nazim|Raja Rani|Cute expressions|Fahadh's wife|Neram
Nithya Menen|Thiruchitrambalam|Best friend next door|"Shobana"|O Kadhal Kanmani
Aishwarya Rajesh|Kaaka Muttai|Powerful village roles|Slum mother|Kanaa
Shruti Haasan|3|Singer too|Kamal's daughter|7aum Arivu
Keerthy Suresh|Remo|Nurse's love|National award|Sarkar
Sai Pallavi|Maari 2|"Rowdy Baby"|"Malar teacher"|Amaran
Priya Bhavani Shankar|Meyaadha Maan|News reader first|TV serial|Yaanai
Priyanka Mohan|Doctor|Soft smile|Bengaluru|Don
Manju Warrier|Asuran|Malayalam superstar|Comeback|Thunivu
Aparna Balamurali|Soorarai Pottru|"Bommi"|Bakery wife|Raayan
Malavika Mohanan|Master|Cinematographer's daughter|Tribal fighter|Thangalaan
Andrea Jeremiah|Aayirathil Oruvan|Singer|Husky voice|Vada Chennai
Varalaxmi Sarathkumar|Sarkar|Villain roles|Star's daughter|Podaa Podi
Oviya|Kalavani|Bigg Boss craze|"Army"|Marina
Nandita Swetha|Attakathi|Village charm|"Kumudha happy"|Idharkuthane Aasaipattai Balakumara
Iswarya Menon|Naan Sirithal|Fitness|Laughing film|Tamizh Padam 2
Catherine Tresa|Madras|North Chennai love|"Kalaiarasi"|Kadamban
Ritika Singh|Irudhi Suttru|Real boxer|National award|Oh My Kadavule
Megha Akash|Enai Noki Paayum Thota|Long-delayed film|"Maruvaarthai"|Petta
Aditi Shankar|Viruman|Director's daughter|Doctor|Maaveeran
Dushara Vijayan|Sarpatta Parambarai|Fiery wife|"Mariamma"|Raayan
Lijomol Jose|Jai Bhim|Tribal wife fighting for justice|"Sengeni"|Sivappu Manjal Pachai
Rajisha Vijayan|Karnan|Kerala star|Horse village|Jai Bhim
Gouri G. Kishan|96|Young school love|Yellow churidar|Master
Mamitha Baiju|Dude|Kerala Gen Z star|"Premalu"|Rebel
Kayadu Lohar|Dragon|New viral crush|Assam|Idhayam Murali
Krithi Shetty|The Warriorr|Telugu debut star|"Bullet Song"|Love Insurance Kompany
Silk Smitha|Moondram Pirai|Item songs|"Ponmeni Uruguthey"|Sakalakala Vallavan
Kovai Sarala|Sathi Leelavathi|Comedy queen|Kongu slang|Kanchana
Urvashi|Magalir Mattum|Comic timing|Kerala star|Mundhanai Mudichu
Saranya Ponvannan|Thenmerku Paruvakaatru|Everybody's mother|National award|Velaiilla Pattadhari
Sangeetha|Pithamagan|Bold supporting role|Singer Krish's wife|Uyir
Ranjitha|Nadodi Thendral|90s village lead|Village belle|Jai Hind
Sukanya|Indian|Freedom fighter's wife|Bharatanatyam|Chinna Gounder
Mumtaj|Kushi|"Kattipudi"|2000s glamour|Monisha En Monalisa
Madhoo|Roja|"Chinna Chinna Aasai"|Kashmir wife|Gentleman
Manisha Koirala|Bombay|"Uyire"|Nepal|Indian
Aishwarya Rai|Jeans|Skeleton dance|Seven wonders song|Enthiran
Genelia|Boys|Bubbly debut|College gang|Santosh Subramaniam
Divya Spandana|Vaaranam Aayiram|Politician|Kannada star Ramya|Polladhavan
Regina Cassandra|Maanagaram|One-night city film|Chennai|Kedi Billa Killadi Ranga
Bindu Madhavi|Kedi Billa Killadi Ranga|Bigg Boss|Telugu girl|Desingu Raja
Remya Nambeesan|Pizza|Singer too|Haunted delivery|Sethupathi
Janani Iyer|Avan Ivan|Bigg Boss|Constable role|Thegidi
Vani Bhojan|Oh My Kadavule|TV serial star|"Deivamagal"|Lockup
`, 'Tamil'),
  Kannada: parse(`
Leelavathi|Bhakta Kumbara|Mother roles|Farm at Soladevanahalli|Santha Thukaram
Pandari Bai|Bedara Kannappa|First heroine of the industry|Sacrificing mother|Sant Sakhu
B. Saroja Devi|Kittur Chennamma|"Abhinaya Saraswathi"|Warrior queen|Mahakavi Kalidasa
Harini|Naandi|60s sweet lead|Udaya Kumar era|Mangala Muhurtha
Jayanthi|Edakallu Guddada Mele|"Abhinaya Sharade"|Bold wife|Miss Leelavathi
Bharathi|Bangarada Manushya|Rajkumar's pair|Vishnuvardhan's wife|Mayor Muthanna
Kalpana|Sharapanjara|"Minugu Taare"|Mental hospital|Belli Moda
Aarathi|Nagarahaavu|Puttanna films|Alamelu|Ranganayaki
Jayamala|Premada Kanike|Dr. Rajkumar's pair|Sabarimala claim|Shankar Guru
Manjula|Sampathige Savaal|Bossy village girl|Tongue-lashing|Eradu Kanasu
Lakshmi|Naa Ninna Mareyalare|Julie|TV talk host|Gaalimaathu
Padmapriya|Bangarada Gudi|70s classic|Rajkumar's pair|Shankar Guru
Padma Vasanthi|Manasa Sarovara|Broken-love film|Puttanna|Dharmasere
Ambika|Chalisuva Modagalu|80s star|Kerala sisters|Eradu Rekhegalu
Gayatri|Auto Raja|80s lead|Anant Nag's wife|Jwalamukhi
Madhavi|Haalu Jenu|Dying wife|Kohl eyes|Malaya Marutha
Saritha|Hosa Belaku|Expressive eyes|Dubbing voice|Keralida Simha
Geetha|Shruthi Seridaaga|80s lead|TV serial mother|Anuraga Aralithu
Suhasini|Bandhana|Doctor's love|Mani Ratnam's wife|Hosa Neeru
Sumalatha|Aahuthi|Ambareesh's wife|Mandya MP|Avatara Purusha
Bhavya|Pranayada Pakshi|80s sweetheart|Two-hero triangle|Neenu Nakkare Haalu Sakkare
Mahalakshmi|Swabhimana|80s village lead|Became a nun|Parashurama
Tara|Hasina|Short, strong acting|National award|Munjaneya Manju
Vinaya Prasad|Ganeshana Maduve|Comedy wife|TV serials|Neenu Nakkare Haalu Sakkare
Umashree|Gulabi Talkies|Comedy to national award|Minister|Kothigalu Saar Kothigalu
Sudharani|Ananda|Teen debut with Shivanna|Neighbour romance|Mysore Mallige
Malashri|Nanjundi Kalyana|"Lady action star"|"Kanasina Rani"|Gajapathi Garvabhanga
Shruti|Shruthi|Crying queen|Sharan's sister|Gowri Ganesha
Khushbu|Ranadheera|80s breakthrough|"Entu Entu"|Anjada Gandu
Juhi Chawla|Premaloka|College musical|"Yaarele Ninna"|Kindari Jogi
Roopa Iyer|Mukhaputa|Director too|Model|Chandra
Sithara|Halunda Tavaru|Homely sister|Kerala|Hrudaya Haadithu
Soundarya|Apthamitra|Haunted by a dancer|Plane crash|Dweepa
Shilpa|Janumada Jodi|Devadasi's daughter love|Village tragedy|Bhoomi Thayiya Chochchala Maga
Prema|Om|"Madhuri"|Don-making love|Nammoora Mandara Hoove
Suman Nagarkar|Beladingala Baale|Voice on a phone|Unseen chess caller|Nammoora Mandara Hoove
Bhavana Ramanna|Chandramukhi Pranasakhi|Classical dancer|Politics|Shanti
Anu Prabhakar|Hrudaya Hrudaya|Soft roles|Jayanthi's ex daughter-in-law|Sneha Loka
Isha Koppikar|Surya Vamsha|"Khallas" dancer|Mumbai|O Nanna Nalle
Rakshita|Appu|Puneeth's first heroine|Director Prem's wife|Kalasipalya
Ramya|Amruthadhare|"Sandalwood Queen"|Former MP|Abhi
Radhika Kumaraswamy|Ninagagi|Producer too|Crying sister role|Thavarige Baa Thangi
Radhika Pandit|Moggina Manasu|"Sandalwood Princess"|Yash's wife|Krishnan Love Story
Pooja Gandhi|Mungaru Male|Rainy-season love|"Dandupalya"|Milana
Daisy Bopanna|Gaalipata|Coorg model|Three couples|Aithalakkadi
Neethu|Gaalipata|Three couples|Bigg Boss|Jokefalls
Bhavana Rao|Gaalipata|Dancer|Bold villain roles|Attahasa
Sharmila Mandre|Sajani|Producer|Bengaluru model|Venkata in Sankata
Aindrita Ray|Manasaare|Mental-asylum romance|Diganth's wife|Meravanige
Nidhi Subbaiah|Pancharangi|Coorg charm|Beach matchmaking|Krishnan Marriage Story
Haripriya|Ugramm|Bold modern roles|Vasishta's wife|Neer Dose
Parvathy|Milana|Divorce-to-love story|Kerala star|Prithvi
Bhavana|Jackie|Puneeth's pair|Kerala star|Bajarangi
Priyamani|Raam|Puneeth's pair|National award|Eno Onthara
Sindhu Menon|Nandhi|Kerala|Sudeep's early heroine|Kushi
Rekha Vedavyas|Chitra|Skinny 2000s star|"Jinke Mari"|Hudugaata
Shubha Poonja|Moggina Manasu|Friends in college|Bigg Boss|Taja Suddi
Sanjjanaa Galrani|Ganda Hendathi|Bold debut|Sister Nikki|Mylari
Ragini Dwivedi|Kempe Gowda|"Tuppa Beka Tuppa"|Lady cop|Veera Madakari
Meghana Raj|Rajahuli|Chiranjeevi Sarja's wife|Actor couple's daughter|Aatagara
Sruthi Hariharan|Lucia|Kerala-born|Dream-pill love|Godhi Banna Sadharana Mykattu
Rachita Ram|Bulbul|"Dimple Queen"|TV serial "Arasi"|Ayogya
Amulya|Cheluvina Chittara|"Golden Queen"|School-girl debut|Shravani Subramanya
Kriti Kharbanda|Googly|"Doctor"|Delhi girl|Chiru
Deepa Sannidhi|Saarathi|Chikmagalur|Darshan's pair|Paramathma
Pranitha Subhash|Porki|Big eyes|Bangalore|Bheema Theeradalli
Shraddha Srinath|U Turn|Flyover mystery|Lawyer|Operation Alamelamma
Rashmika Mandanna|Kirik Party|"Saanvi"|Coorg|Anjani Putra
Samyuktha Hegde|Kirik Party|Energetic junior|Hoop dance|College Kumar
Srinidhi Shetty|K.G.F|"Reena"|Miss Supranational|K.G.F: Chapter 2
Sapthami Gowda|Kantara|Forest guard "Leela"|Swimmer|Yuva
Rukmini Vasanth|Sapta Saagaradaache Ello|"Priya"|Soldier's daughter|Kantara: Chapter 1
Chaithra J. Achar|Sapta Saagaradaache Ello – Side B|Singer too|"Surabhi"|Toby
Ashika Ranganath|Raambo 2|"Chuttu Chuttu"|Tumkur|Mugulu Nage
Sreeleela|Kiss|Dance|Studying medicine|Bharaate
Nabha Natesh|Vajrakaya|Sringeri|"Pataka"|Lee
Aditi Prabhudeva|Bajaar|TV serial start|Davangere|Singaara
Sanvi Srivastava|Mufti|Varanasi|Rakshit's heroine|Avane Srimannarayana
Rukmini Vijayakumar|Bhajarangi|Bharatanatyam|Fierce villain|Final Cut of Director
Milana Nagaraj|Love Mocktail|Real-life husband as hero|"Nidhima"|Brindavana
Amrutha Iyengar|Popcorn Monkey Tiger|Mysuru|Badava's girl|Badava Rascal
Manvitha Kamath|Tagaru|Radio jockey|"Kendasampige"|Kendasampige
Mayuri Kyatari|Krishna Leela|TV serial star|"Ashwini Nakshatra"|Ishtakamya
Reeshma Nanaiah|Ek Love Ya|Coorg|New-generation|KD: The Devil
Nishvika Naidu|Amma I Love You|Dance reels|"Hithalaka Karibyada Maava"|Padde Huli
Asha Bhat|Roberrt|Miss Supranational|Bhadravathi|Junglee
Aradhana Ram|Kaatera|Malashri's daughter|Village fighter|One big debut
Neetha Ashok|Vikrant Rona|TV start|"Panna"|Naa Mechida Huduga
Kavya Shetty|Ishtakamya|Mangaluru model|Vamp roles|Zoom
Vaibhavi Shandilya|Raj Vishnu|Mumbai|Sharan's pair|Martin
Dhanya Ramkumar|Ninna Sanihake|Rajkumar's granddaughter|Family debut|The Judgement
Girija Lokesh|Kakana Kote|Theatre mother|Srujan's mother|Jugaari
Hema Choudhary|Shubhamangala|70s and villain mother|TV serial "Amruthavarshini"|Deepa
Pavithra Lokesh|Naayi Neralu|State award|Naresh|Ulta Palta
Sudha Belawadi|Mungaru Male|Modern mother|Theatre family|Gaalipata
Arundhathi Nag|Jogi|Mother searching for her son|Ranga Shankara|Godhi Banna Sadharana Mykattu
B. V. Radha|Navakoti Narayana|Comic and vamp roles|Theatre company|Kaleju Ranga
B. Jayamma|Hemareddy Mallamma|Early singing star|Gubbi company|Gunasagari
M. V. Rajamma|Kittur Chennamma|First woman producer|Mother roles|School Master
Mynavathi|Kula Vadhu|Pandari Bai's sister|60s lead|Abba Aa Hudugi
Nikita Thukral|Krantiveera Sangolli Rayanna|Mumbai|Queen role|Prince
Jennifer Kotwal|Jogi|Mumbai model|Don's love|Masti
Tejaswini Prakash|Masanada Makkalu|Bigg Boss|TV villain|Gooli
Priyanka Upendra|H2O|Bengali wife of Real Star|Horror comeback|Mummy
`, 'Kannada'),
};

const FILMS: Record<Industry, EveryoneCard[]> = {
  Telugu: parse(`
Baahubali|2015|Prince fights for his kingdom|Waterfall|Prabhas and Tamannaah
RRR|2022|Two friends fight the British|Oscar|Jr. NTR, Ram Charan and Alia Bhatt
Pushpa|2021|Coolie becomes a smuggler|Red wood|Allu Arjun and Rashmika
Magadheera|2009|Lovers reborn after 400 years|100 soldiers|Ram Charan and Kajal
Pokiri|2006|Gangster is secretly a cop|Undercover|Mahesh Babu and Ileana
Arjun Reddy|2017|Heartbroken surgeon|Motorbike|Vijay Deverakonda and Shalini Pandey
Eega|2012|Dead lover takes revenge|Insect|Nani and Samantha
Athadu|2005|Hitman hides in a village family|Wrong identity|Mahesh Babu and Trisha
Gabbar Singh|2012|Funny village cop|Red towel|Pawan Kalyan and Shruti Haasan
Attarintiki Daredi|2013|Grandson brings aunt home|Driver|Pawan Kalyan and Samantha
Srimanthudu|2015|Rich man adopts a village|Bicycle|Mahesh Babu and Shruti Haasan
Bommarillu|2006|Son versus controlling father|Hasini|Siddharth and Genelia
Arya|2004|One-side lover|Feel my love|Allu Arjun and Anu Mehta
Happy Days|2007|Four years of engineering college|Ragging|Varun Sandesh and Tamannaah
Jersey|2019|Failed cricketer returns at 36|Railway station scream|Nani and Shraddha Srinath
Mahanati|2018|Life of a legendary actress|Savitri|Dulquer Salmaan and Keerthy Suresh
Geetha Govindam|2018|Lecturer misunderstood by a girl|Bus|Vijay Deverakonda and Rashmika
Ala Vaikunthapurramuloo|2020|Babies swapped at birth|Rich house|Allu Arjun and Pooja Hegde
Rangasthalam|2018|Partly deaf man in a village election|Hearing aid|Ram Charan and Samantha
Khaidi|1983|Wronged man escapes police|Hero's big break|Chiranjeevi and Madhavi
Shiva|1989|Student fights college gangs|Cycle chain|Nagarjuna and Amala
Mayabazar|1957|Magic at a royal wedding|Ghatotkacha|N. T. Rama Rao and Savitri
Sankarabharanam|1980|Classical music guru|Tradition|Somayajulu and Manju Bhargavi
Jagadeka Veerudu Athiloka Sundari|1990|Angel loses her ring on Earth|Indra's daughter|Chiranjeevi and Sridevi
Indra|2002|Leader living as a taxi driver|Kasi|Chiranjeevi and Sonali Bendre
Simhadri|2003|Loyal servant with a violent past|Kerala|Jr. NTR and Bhumika
Chatrapathi|2005|Refugee becomes a port don|Shark|Prabhas and Shriya
Nuvvu Naaku Nachav|2001|Guest falls for the engaged girl|Water park|Venkatesh and Aarthi Agarwal
Okkadu|2003|Kabaddi player rescues a girl|Charminar|Mahesh Babu and Bhumika
Kushi|2001|Two egos in love|Waist|Pawan Kalyan and Bhumika
Dookudu|2011|Family hides truth from father|Fake TV show|Mahesh Babu and Samantha
Tholi Prema|1998|Boy silently loves a girl|Diwali crackers|Pawan Kalyan and Keerthi Reddy
Manam|2014|Family reborn together|Three generations|Nagarjuna and Shriya
Arundhati|2009|Queen fights an evil spirit|Fort at Gadwal|Sonu Sood and Anushka
Race Gurram|2014|Two brothers always fighting|Kill Bill Pandey|Allu Arjun and Shruti Haasan
Sita Ramam|2022|Soldier gets letters from a stranger|Kashmir|Dulquer Salmaan and Mrunal Thakur
HanuMan|2024|Village boy gets superpowers|Low budget|Teja Sajja and Amritha Aiyer
Salaar|2023|Friend protects a friend's throne|Khansaar|Prabhas and Shruti Haasan
Kalki 2898 AD|2024|Mahabharata meets the future|Talking car|Prabhas and Deepika
Pathala Bhairavi|1951|Gardener fights a wizard for a princess|Magic statue|N. T. Rama Rao and Malathi
Devadasu|1953|Drunkard pining for his childhood love|Dog and bottle|Akkineni Nageswara Rao and Savitri
Missamma|1955|Two teachers pretend to be married|Fake couple|N. T. Rama Rao and Savitri
Gundamma Katha|1962|Two brothers tame a proud stepmother|Suryakantham|N. T. Rama Rao, ANR, Savitri and Jamuna
Lava Kusa|1963|Twin sons sing their father's story|Ramayana|N. T. Rama Rao and Anjali Devi
Alluri Seetarama Raju|1974|Tribal rebel fights the British|Bow and arrow|Superstar Krishna and Vijaya Nirmala
Adavi Ramudu|1977|Forest officer stops smugglers|Elephants|N. T. Rama Rao and Jaya Prada
Maro Charitra|1978|Telugu girl and Tamil boy in Vizag|One-year separation|Kamal Haasan and Saritha
Sagara Sangamam|1983|Failed dancer and his lost love|Dancing on a well|Kamal Haasan and Jaya Prada
Swati Mutyam|1986|Innocent man marries a widow|Kamal's innocence|Kamal Haasan and Radhika
Aha Naa Pellanta|1987|Miser father tests a groom|Hanging chicken|Rajendra Prasad and Rajani
Geethanjali|1989|Two dying people fall in love|Ooty|Nagarjuna and Girija
Kshana Kshanam|1991|Girl and thief run through a jungle|Bank robbery|Venkatesh and Sridevi
Chanti|1992|Innocent singer raised like a slave|Lullabies|Venkatesh and Meena
Gharana Mogudu|1992|Worker marries his arrogant boss|Factory|Chiranjeevi and Nagma
Aditya 369|1991|Time machine to a king's court|Krishnadevaraya|Balakrishna and Mohini
Yamaleela|1994|Death god loses his book|Naughty son|Ali and Indraja
Bhairava Dweepam|1994|Prince rescues a girl from a sorcerer|Ugly curse|Balakrishna and Roja
Subhalagnam|1994|Wife sells her husband for money|One crore|Jagapathi Babu, Aamani and Roja
Pedarayudu|1995|Village head who gives judgement|Rajinikanth cameo|Mohan Babu and Soundarya
Pelli Sandadi|1996|Man is about to marry his lover's sister|Wedding house|Srikanth, Ravali and Deepti Bhatnagar
Ninne Pelladata|1996|Fun-loving cousin romance|Big family|Nagarjuna and Tabu
Annamayya|1997|Saint singer of Tirupati|Keerthanas|Nagarjuna, Ramya Krishnan and Kasturi
Suswagatham|1998|Boy waits four years for a girl's yes|Bus stop|Pawan Kalyan and Devayani
Samarasimha Reddy|1999|Faction leader hides as a servant|Rayalaseema|Balakrishna and Simran
Narasimha Naidu|2001|Gentle dance teacher with a violent past|Train scene|Balakrishna and Simran
Nuvve Kavali|2000|Childhood friends realise it is love|Neighbours|Tarun and Richa
Murari|2001|Family cursed every 48 years|Goddess|Mahesh Babu and Sonali Bendre
Manmadhudu|2002|Office boss who hates women|"Ladies" punch lines|Nagarjuna and Sonali Bendre
Idiot|2002|Constable's son loves the commissioner's daughter|"Chantigadu"|Ravi Teja and Rakshita
Jayam|2002|Runaway love chased by a cousin|Forest|Nithiin and Sadha
Tagore|2003|Professor kidnaps corrupt officials|"Kshaminchu"|Chiranjeevi and Shriya
Varsham|2004|Love that starts in the rain|Silver anklets|Prabhas and Trisha
Shankar Dada M.B.B.S.|2004|Rowdy joins medical college|Hug|Chiranjeevi and Sonali Bendre
Amma Nanna O Tamila Ammayi|2003|Kickboxer finds his father|Boxing ring|Ravi Teja and Asin
Malliswari|2004|Bank clerk protects a princess|Marriage-crazy bachelor|Venkatesh and Katrina Kaif
Godavari|2006|Love blooms on a boat trip|River to Bhadrachalam|Sumanth and Kamalinee Mukherjee
Anand|2004|Independent girl and a rich neighbour|Good coffee|Raja and Kamalinee Mukherjee
Nuvvostanante Nenoddantana|2005|City boy farms to win a girl|Paddy challenge|Siddharth and Trisha
Yamadonga|2007|Thief fools the god of death|Heaven's court|Jr. NTR and Priyamani
Desamuduru|2007|Reporter loves a sanyasini|Kullu Manali|Allu Arjun and Hansika
Lakshyam|2007|Brothers and a bank scam|College brother|Gopichand and Anushka
Dhee|2007|Clever man hides in a don's house|"Chari" the accountant|Manchu Vishnu and Genelia
Ready|2008|Joint family fools two villain uncles|Wrong wedding kidnap|Ram Pothineni and Genelia
Parugu|2008|Village girls run away from home|Sister's elopement|Allu Arjun and Sheela
Kick|2009|Man does everything for thrill|Robberies for children|Ravi Teja and Ileana
Maryada Ramanna|2010|Hero is safe only inside the enemy's house|Doorstep|Sunil and Saloni
Ye Maaya Chesave|2010|Hindu boy, Christian girl upstairs|"Jessie"|Naga Chaitanya and Samantha
Vedam|2010|Five strangers meet in a hospital|"Cable Raju"|Allu Arjun and Anushka
Seethamma Vakitlo Sirimalle Chettu|2013|Two brothers with no names|"Peddodu, Chinnodu"|Venkatesh, Mahesh Babu and Samantha
Mirchi|2013|Stranger changes a violent family|Umbrella lovers|Prabhas and Anushka
Legend|2014|Exiled son returns to fight|Wheelchair villain|Balakrishna and Radhika Apte
Drushyam|2014|Father hides a crime for his family|Movies and alibi|Venkatesh and Meena
Temper|2015|Corrupt cop turns good|"Daya"|Jr. NTR and Kajal
Janatha Garage|2016|Nature lover joins a mechanic don|Trees|Jr. NTR and Samantha
Pelli Choopulu|2016|Wrong marriage meeting becomes a business|Food truck|Vijay Deverakonda and Ritu Varma
Shatamanam Bhavati|2017|Grandparents wait for their children|Sankranti|Sharwanand and Anupama
Fidaa|2017|NRI falls for a village girl|"Bhanumathi, single piece"|Varun Tej and Sai Pallavi
Bharat Ane Nenu|2018|Student becomes chief minister|Traffic fines|Mahesh Babu and Kiara Advani
Goodachari|2018|Orphan becomes a secret agent|"Trinetra"|Adivi Sesh and Sobhita Dhulipala
F2: Fun and Frustration|2019|Husbands troubled by sisters|"Vareva"|Venkatesh, Varun Tej and Tamannaah
Uppena|2021|Fisherman loves a rich man's daughter|Cut-off honour|Vaishnav Tej and Krithi Shetty
Jathi Ratnalu|2021|Three village fools stuck in a murder case|"Chitti"|Naveen Polishetty and Faria Abdullah
Akhanda|2021|Aghora twin destroys evil|Trident|Balakrishna and Pragya Jaiswal
DJ Tillu|2022|DJ traps himself in a murder|"Radhika"|Siddu Jonnalagadda and Neha Shetty
Bimbisara|2022|Cruel king travels to our time|Magic mirror|Kalyan Ram and Catherine Tresa
Karthikeya 2|2022|Doctor searches for a god's anklet|Dwaraka|Nikhil and Anupama
Balagam|2023|Family unites over a grandfather's death|Crow ritual|Priyadarshi and Kavya Kalyanram
Hi Nanna|2023|Single dad tells his daughter a story|Mother's identity|Nani and Mrunal Thakur
Dasara|2023|Coal village friends and revenge|Silk Bar|Nani and Keerthy Suresh
Devara|2024|Sea warrior stops smugglers|Red sea|Jr. NTR and Janhvi Kapoor
Lucky Baskhar|2024|Bank clerk gets rich by scam|1992 stock market|Dulquer Salmaan and Meenakshi Chaudhary
`, 'Telugu'),
  Hindi: parse(`
Sholay|1975|Two crooks hired to catch a bandit|Coin|Amitabh, Dharmendra and Hema Malini
Dilwale Dulhania Le Jayenge|1995|Europe trip love story|Mustard field|Shah Rukh Khan and Kajol
3 Idiots|2009|Engineering college friends|Ladakh lake|Aamir Khan and Kareena
Lagaan|2001|Villagers play cricket for tax|British|Aamir Khan and Gracy Singh
Dangal|2016|Father trains his daughters|Gold medal|Aamir Khan and Fatima Sana Shaikh
PK|2014|Alien lost in India|Radio|Aamir Khan and Anushka Sharma
Mughal-E-Azam|1960|Prince loves a court dancer|Mirrors|Dilip Kumar and Madhubala
Kuch Kuch Hota Hai|1998|Daughter reunites dad's friend|Basketball|Shah Rukh Khan, Kajol and Rani
Kabhi Khushi Kabhie Gham|2001|Rich family splits over a marriage|Helicopter|Shah Rukh Khan and Kajol
Gadar|2001|Truck driver crosses the border|Hand pump|Sunny Deol and Ameesha Patel
Munna Bhai M.B.B.S.|2003|Gangster joins medical college|Magical hug|Sanjay Dutt and Gracy Singh
Hera Pheri|2000|Three broke men and a wrong call|Dhoti|Akshay Kumar and Tabu
Chak De! India|2007|Disgraced captain coaches women|Hockey|Shah Rukh Khan and his team
Taare Zameen Par|2007|Boy struggles to read|Art teacher|Aamir Khan and Darsheel Safary
Dil Chahta Hai|2001|Three friends grow up|Goa|Aamir Khan and Preity Zinta
Zindagi Na Milegi Dobara|2011|Bachelor road trip|Tomatoes|Hrithik Roshan and Katrina
Yeh Jawaani Hai Deewani|2013|Traveller meets a studious girl|Manali|Ranbir Kapoor and Deepika
Bajrangi Bhaijaan|2015|Man takes a lost girl home|Pakistan|Salman Khan and Kareena
Sultan|2016|Wrestler's comeback|Haryana|Salman Khan and Anushka Sharma
Pathaan|2023|Exiled spy returns|Train fight|Shah Rukh Khan and Deepika
Jawan|2023|Father and son fix the system|Bandaged face|Shah Rukh Khan and Nayanthara
Animal|2023|Son obsessed with his father|Machine gun|Ranbir Kapoor and Rashmika
Chennai Express|2013|Man stuck with a don's daughter|Tangaballi|Shah Rukh Khan and Deepika
Dabangg|2010|Corrupt but fun cop|Sunglasses on collar|Salman Khan and Sonakshi Sinha
Krrish|2006|Masked superhero|Singapore|Hrithik Roshan and Priyanka Chopra
Dhoom|2004|Cops chase bike robbers|Pizza boys|John Abraham and Esha Deol
Om Shanti Om|2007|Junior artist is reborn|Chandelier|Shah Rukh Khan and Deepika
Queen|2014|Bride goes on honeymoon alone|Paris|Rajkummar Rao and Kangana
Rang De Basanti|2006|Students become revolutionaries|Fighter jet crash|Aamir Khan and Soha Ali Khan
Hum Aapke Hain Koun..!|1994|Two families and many weddings|Purple saree|Salman Khan and Madhuri
Andaz Apna Apna|1994|Two fools woo an heiress|Flop turned cult|Aamir, Salman and Raveena
Deewaar|1975|Brothers: cop and smuggler|786|Amitabh Bachchan and Parveen Babi
Mr. India|1987|Man with an invisible gadget|Mogambo|Anil Kapoor and Sridevi
Jab We Met|2007|Talkative girl on a train|Missed station|Shahid Kapoor and Kareena
Bhool Bhulaiyaa|2007|Doctor solves a haunted palace|Locked room|Akshay Kumar and Vidya Balan
Ghajini|2008|Man who forgets every 15 minutes|Tattoos|Aamir Khan and Asin
Stree|2018|Ghost who takes men at night|Come tomorrow|Rajkummar Rao and Shraddha Kapoor
Awaara|1951|Judge's son becomes a thief|Moscow fame|Raj Kapoor and Nargis
Mother India|1957|Village woman shoots her own son|Plough|Nargis and Sunil Dutt
Pyaasa|1957|Unloved poet thought to be dead|Poems|Guru Dutt and Waheeda Rehman
Guide|1965|Tour man becomes a holy man|Fast for rain|Dev Anand and Waheeda Rehman
Teesri Manzil|1966|Drummer blamed for a hotel death|Drums|Shammi Kapoor and Asha Parekh
Padosan|1968|Simple man wins a girl by fake singing|Window playback|Sunil Dutt and Saira Banu
Aradhana|1969|Unwed mother and a pilot's son|Toy-train song|Rajesh Khanna and Sharmila Tagore
Anand|1971|Dying man spreads joy|"Babumoshai"|Rajesh Khanna and Amitabh Bachchan
Pakeezah|1972|Courtesan with beautiful feet|Train letter|Meena Kumari and Raaj Kumar
Bobby|1973|Rich boy, fisherman's girl|Teen love|Rishi Kapoor and Dimple Kapadia
Zanjeer|1973|Angry cop haunted by a horse|Bracelet|Amitabh Bachchan and Jaya
Amar Akbar Anthony|1977|Three brothers raised in three religions|Blood-donation scene|Amitabh, Vinod Khanna and Rishi Kapoor
Don|1978|Street singer replaces a criminal|11 countries' police|Amitabh Bachchan and Zeenat Aman
Gol Maal|1979|Man invents a twin to keep his job|Fake moustache|Amol Palekar and Bindiya Goswami
Umrao Jaan|1981|Lucknow courtesan poet|Ghazals|Rekha and Farooq Shaikh
Jaane Bhi Do Yaaro|1983|Two photographers and a corpse|Mahabharata stage|Naseeruddin Shah and Ravi Baswani
Masoom|1983|Wife learns of husband's other child|"Lakdi ki kaathi"|Naseeruddin Shah and Shabana Azmi
Qayamat Se Qayamat Tak|1988|Lovers from enemy families run away|Tragic end|Aamir Khan and Juhi Chawla
Tezaab|1988|Good student turned goon loves a dancer|"Ek Do Teen"|Anil Kapoor and Madhuri Dixit
Maine Pyar Kiya|1989|Rich boy must earn his love|Pigeon and "Friend" cap|Salman Khan and Bhagyashree
Aashiqui|1990|Singer and typist in love|Jacket over heads|Rahul Roy and Anu Aggarwal
Jo Jeeta Wohi Sikandar|1992|Carefree boy wins for his brother|Cycle race|Aamir Khan and Ayesha Jhulka
Baazigar|1993|Man in love for revenge|Pushed off a roof|Shah Rukh Khan and Kajol
Darr|1993|Obsessed stalker|"K-K-K-Kiran"|Shah Rukh Khan and Juhi Chawla
Damini|1993|Woman fights for a maid's justice|"Tareekh pe tareekh"|Rishi Kapoor and Meenakshi Seshadri
Karan Arjun|1995|Brothers reborn for revenge|"Mere bete aayenge"|Salman Khan and Shah Rukh Khan
Rangeela|1995|Junior dancer becomes a star|Black-ticket seller|Aamir Khan and Urmila Matondkar
Raja Hindustani|1996|Taxi driver marries a rich girl|"Pardesi"|Aamir Khan and Karisma Kapoor
Border|1997|One night battle in the desert|Longewala|Sunny Deol and Suniel Shetty
Dil To Pagal Hai|1997|Dance troupe love triangle|Valentine's Day|Shah Rukh Khan and Madhuri Dixit
Satya|1998|Newcomer joins the Mumbai mafia|Bhiku Mhatre|J. D. Chakravarthy and Urmila Matondkar
Hum Dil De Chuke Sanam|1999|Husband takes wife to her lover|Italy trip|Salman Khan and Aishwarya Rai
Sarfarosh|1999|Cop finds a singer behind arms smuggling|Ghazal singer|Aamir Khan and Sonali Bendre
Hum Saath-Saath Hain|1999|Perfect joint family breaks and unites|Three brothers|Salman Khan and Sonali Bendre
Kaho Naa... Pyaar Hai|2000|Lover dies, look-alike appears|New Zealand|Hrithik Roshan and Ameesha Patel
Mohabbatein|2000|Music teacher against a strict principal|Violin and leaves|Shah Rukh Khan and Aishwarya Rai
Devdas|2002|Rich drunkard dies at his love's gate|"Paro"|Shah Rukh Khan and Aishwarya Rai
Koi... Mil Gaya|2003|Slow-minded boy befriends an alien|"Jaadu"|Hrithik Roshan and Preity Zinta
Kal Ho Naa Ho|2003|Dying man sets up his love with another|New York|Shah Rukh Khan and Preity Zinta
Baghban|2003|Old parents separated by their sons|Retirement|Amitabh Bachchan and Hema Malini
Main Hoon Na|2004|Army major goes back to college|Rickshaw chase|Shah Rukh Khan and Sushmita Sen
Swades|2004|NASA scientist returns to a village|Electricity|Shah Rukh Khan and Gayatri Joshi
Veer-Zaara|2004|Indian pilot jailed in Pakistan for love|22 years|Shah Rukh Khan and Preity Zinta
Black|2005|Teacher helps a deaf-blind girl|Helen Keller style|Amitabh Bachchan and Rani Mukerji
Bunty Aur Babli|2005|Small-town con couple|Selling the Taj Mahal|Abhishek Bachchan and Rani Mukerji
Vivah|2006|Sweet arranged marriage|"Jal lijiye"|Shahid Kapoor and Amrita Rao
Welcome|2007|Dons search a groom for their sister|"Control Uday"|Akshay Kumar and Katrina Kaif
Partner|2007|Love guru helps a shy man|Dating advice|Salman Khan and Govinda
Jodhaa Akbar|2008|Rajput princess weds a Mughal|Taming an elephant|Hrithik Roshan and Aishwarya Rai
A Wednesday|2008|Common man threatens the police|Terrace phone call|Naseeruddin Shah and Anupam Kher
Band Baaja Baaraat|2010|Partners plan weddings|"Shaadi Mubarak"|Ranveer Singh and Anushka Sharma
My Name Is Khan|2010|Man with Asperger's travels to meet the president|San Francisco|SRK and Kajol
Singham|2011|Honest cop fights a politician|"Aata majhi satakli"|Ajay Devgn and Kajal
Rockstar|2011|College boy finds pain and fame|"Sadda Haq"|Ranbir Kapoor and Nargis Fakhri
Barfi!|2012|Deaf-mute boy's sweet love story|Darjeeling|Ranbir Kapoor and Priyanka Chopra
Gangs of Wasseypur|2012|Coal mafia revenge over generations|"Keh ke lunga"|Manoj Bajpayee and Richa Chadha
Kahaani|2012|Pregnant woman searches in Kolkata|Durga Puja|Vidya Balan and Parambrata
Aashiqui 2|2013|Drunk singer makes his love a star|Rain and jacket|Aditya Roy Kapur and Shraddha Kapoor
Bhaag Milkha Bhaag|2013|Life of a champion runner|"Flying Sikh"|Farhan Akhtar and Sonam Kapoor
Drishyam|2015|Father hides a crime for his family|2nd October|Ajay Devgn and Tabu
Bajirao Mastani|2015|Peshwa warrior's second love|"Malhari"|Ranveer Singh and Deepika Padukone
M.S. Dhoni: The Untold Story|2016|Ticket collector to World Cup captain|Helicopter shot|Sushant Singh Rajput and Disha Patani
Padmaavat|2018|Sultan obsessed with a queen|Mirror|Ranveer Singh, Deepika and Shahid
Andhadhun|2018|Fake blind pianist sees a murder|Rabbit|Ayushmann Khurrana and Tabu
Uri: The Surgical Strike|2019|Army raid across the border|"How's the josh?"|Vicky Kaushal and Yami Gautam
Kabir Singh|2019|Angry surgeon loses his love|"Preeti"|Shahid Kapoor and Kiara Advani
Gully Boy|2019|Slum youth becomes a rapper|Dharavi|Ranveer Singh and Alia Bhatt
Shershaah|2021|Kargil hero|"Yeh dil maange more"|Sidharth Malhotra and Kiara Advani
12th Fail|2023|Poor boy becomes an IPS officer|"Restart"|Vikrant Massey and Medha Shankr
`, 'Hindi'),
  English: parse(`
Titanic|1997|Love on a sinking ship|Iceberg|Leonardo DiCaprio and Kate Winslet
Avatar|2009|Soldier in an alien body|Blue|Sam Worthington and Zoe Saldaña
Inception|2010|Stealing ideas inside dreams|Spinning top|Leonardo DiCaprio and Marion Cotillard
The Dark Knight|2008|Masked hero versus a clown|Why so serious|Christian Bale and Maggie Gyllenhaal
Avengers: Endgame|2019|Heroes undo a snap|Time travel|Robert Downey Jr. and Scarlett Johansson
Jurassic Park|1993|Dinosaur zoo goes wrong|Mosquito|Sam Neill and Laura Dern
The Lion King|1994|Cub returns to rule|Hakuna Matata|Matthew Broderick (voice)
Harry Potter|2001|Boy goes to magic school|Platform|Daniel Radcliffe and Emma Watson
The Lord of the Rings|2001|Long journey to destroy jewellery|Volcano|Elijah Wood and Liv Tyler
The Matrix|1999|World is a simulation|Red pill|Keanu Reeves and Carrie-Anne Moss
Forrest Gump|1994|Simple man's amazing life|Chocolates|Tom Hanks and Robin Wright
The Shawshank Redemption|1994|Innocent man escapes prison|Poster|Tim Robbins and Morgan Freeman
The Godfather|1972|Mafia family|Offer|Al Pacino and Diane Keaton
Star Wars|1977|Space knights versus an empire|Lightsaber|Mark Hamill and Carrie Fisher
The Terminator|1984|Killer robot from the future|I'll be back|Arnold Schwarzenegger and Linda Hamilton
Home Alone|1990|Forgotten kid fights burglars|Christmas|Macaulay Culkin
Jaws|1975|Shark attacks a beach|Bigger boat|Roy Scheider and Lorraine Gary
E.T.|1982|Boy befriends an alien|Bicycle moon|Henry Thomas and Drew Barrymore
Frozen|2013|Princess with ice powers|Snowman|Kristen Bell and Idina Menzel (voices)
Finding Nemo|2003|Father searches the ocean|Clownfish|Ellen DeGeneres (voice)
Toy Story|1995|Playthings come alive|Cowboy|Tom Hanks (voice)
Spider-Man|2002|Student bitten in a lab|Upside-down kiss|Tobey Maguire and Kirsten Dunst
Iron Man|2008|Billionaire builds a suit|Cave|Robert Downey Jr. and Gwyneth Paltrow
Interstellar|2014|Pilot searches for a new planet|Bookshelf|Matthew McConaughey and Anne Hathaway
Gladiator|2000|General becomes a slave|Colosseum|Russell Crowe and Connie Nielsen
Joker|2019|Failed comedian turns criminal|Staircase dance|Joaquin Phoenix and Zazie Beetz
Pirates of the Caribbean|2003|Cursed ship and a drunk captain|Compass|Johnny Depp and Keira Knightley
The Fast and the Furious|2001|Street racers and a cop|Nitrous|Vin Diesel and Michelle Rodriguez
Mission: Impossible|1996|Spy hangs from the ceiling|Self-destructing message|Tom Cruise and Emmanuelle Béart
King Kong|1933|Giant ape loves a woman|Empire State Building|Bruce Cabot and Fay Wray
Rocky|1976|Small-time boxer's big chance|Raw eggs|Sylvester Stallone and Talia Shire
Men in Black|1997|Agents policing aliens|Memory flash|Will Smith and Linda Fiorentino
The Mask|1994|Shy banker finds a magic face|Green|Jim Carrey and Cameron Diaz
Barbie|2023|Doll enters the real world|Pink|Ryan Gosling and Margot Robbie
Oppenheimer|2023|Scientist builds the bomb|Physics|Cillian Murphy and Emily Blunt
Black Panther|2018|King of a hidden nation|Wakanda|Chadwick Boseman and Lupita Nyong'o
Kung Fu Panda|2008|Noodle seller's son becomes a warrior|Dumplings|Jack Black and Angelina Jolie (voices)
Cast Away|2000|Man stuck alone on an island|Volleyball|Tom Hanks and Helen Hunt
The Conjuring|2013|Family in a haunted house|Clap|Patrick Wilson and Vera Farmiga
Anaconda|1997|Film crew hunted by a snake|Amazon river|Ice Cube and Jennifer Lopez
Gone with the Wind|1939|Southern belle in the Civil War|Red staircase|Clark Gable and Vivien Leigh
The Wizard of Oz|1939|Girl carried off by a tornado|Yellow brick road|Judy Garland and Ray Bolger
Casablanca|1942|Old lovers meet in a café during war|Piano song|Humphrey Bogart and Ingrid Bergman
Psycho|1960|Killing at a lonely motel|Shower|Anthony Perkins and Janet Leigh
The Sound of Music|1965|Nanny teaches seven children to sing|Do-Re-Mi|Julie Andrews and Christopher Plummer
Mary Poppins|1964|Magical nanny|Flying umbrella|Julie Andrews and Dick Van Dyke
The Good, the Bad and the Ugly|1966|Three gunmen hunt for gold|Whistle tune|Clint Eastwood and Eli Wallach
Enter the Dragon|1973|Martial artist at an island tournament|Mirror room|Bruce Lee and John Saxon
The Exorcist|1973|Priests save a possessed girl|Spinning head|Linda Blair and Ellen Burstyn
Superman|1978|Alien baby becomes a hero|Red cape|Christopher Reeve and Margot Kidder
Grease|1978|High-school summer love|Leather jackets|John Travolta and Olivia Newton-John
Alien|1979|Creature hunts a spaceship crew|Chest burst|Sigourney Weaver and Tom Skerritt
Raiders of the Lost Ark|1981|Archaeologist races for a holy chest|Rolling boulder|Harrison Ford and Karen Allen
Gandhi|1982|Life of the father of a nation|Salt march|Ben Kingsley and Rohini Hattangadi
Ghostbusters|1984|Friends catch spirits in New York|Marshmallow man|Bill Murray and Sigourney Weaver
Back to the Future|1985|Teen travels to his parents' youth|DeLorean car|Michael J. Fox and Lea Thompson
The Karate Kid|1984|Bullied boy learns to fight|"Wax on, wax off"|Ralph Macchio and Elisabeth Shue
Top Gun|1986|Fighter pilots compete|Sunglasses and bike|Tom Cruise and Kelly McGillis
Dirty Dancing|1987|Holiday romance with a teacher|The lift|Patrick Swayze and Jennifer Grey
Die Hard|1988|Cop alone against robbers in a tower|Barefoot on glass|Bruce Willis and Bonnie Bedelia
Rambo|1982|War veteran alone in the forest|Red headband|Sylvester Stallone and Richard Crenna
Ghost|1990|Dead man protects his girlfriend|Pottery wheel|Patrick Swayze and Demi Moore
Pretty Woman|1990|Businessman hires a girl for a week|Shopping spree|Richard Gere and Julia Roberts
The Silence of the Lambs|1991|Trainee asks a cannibal for help|Moth|Anthony Hopkins and Jodie Foster
Schindler's List|1993|Businessman saves Jews from Nazis|Girl in a red coat|Liam Neeson and Ben Kingsley
Mrs. Doubtfire|1993|Dad dresses as a nanny|Burning chest|Robin Williams and Sally Field
Speed|1994|Bus must not slow down|Bomb|Keanu Reeves and Sandra Bullock
Pulp Fiction|1994|Linked crime stories|Briefcase and dance|John Travolta and Uma Thurman
Braveheart|1995|Scottish rebel fights England|"Freedom!"|Mel Gibson and Sophie Marceau
Jumanji|1995|Board game comes alive|Jungle drums|Robin Williams and Bonnie Hunt
Independence Day|1996|Aliens attack the White House|July 4|Will Smith and Vivica A. Fox
Godzilla|1998|Giant lizard in New York|Nuclear tests|Matthew Broderick and Maria Pitillo
The Mummy|1999|Explorers wake an ancient curse|Scarab beetles|Brendan Fraser and Rachel Weisz
The Sixth Sense|1999|Boy talks to spirits|"I see dead people"|Bruce Willis and Haley Joel Osment
Fight Club|1999|Office man starts secret brawls|First rule|Brad Pitt and Edward Norton
Notting Hill|1999|Bookseller meets a film star|"Just a girl"|Hugh Grant and Julia Roberts
X-Men|2000|School for mutants|Metal claws|Hugh Jackman and Halle Berry
A Beautiful Mind|2001|Genius with imaginary friends|Nobel Prize|Russell Crowe and Jennifer Connelly
Shrek|2001|Green ogre rescues a princess|Swamp and donkey|Mike Myers and Cameron Diaz (voices)
Monsters, Inc.|2001|Scream company meets a little girl|Doors|Billy Crystal and John Goodman (voices)
Ice Age|2002|Mammoth, sloth and tiger save a baby|Squirrel's acorn|Ray Romano (voice)
Troy|2004|War over a stolen queen|Wooden horse|Brad Pitt and Diane Kruger
The Notebook|2004|Old man reads a love story|Kiss in the rain|Ryan Gosling and Rachel McAdams
Mean Girls|2004|New student joins a snobbish gang|Pink on Wednesdays|Lindsay Lohan and Rachel McAdams
The Passion of the Christ|2004|Last hours of Jesus|Cross|Jim Caviezel and Monica Bellucci
The Incredibles|2004|Family of superheroes in hiding|"No capes!"|Craig T. Nelson and Holly Hunter (voices)
Casino Royale|2006|New 007 plays poker|Card table|Daniel Craig and Eva Green
The Devil Wears Prada|2006|Assistant to a terrifying editor|Fashion magazine|Meryl Streep and Anne Hathaway
Night at the Museum|2006|Guard sees statues come alive|Dinosaur skeleton|Ben Stiller and Carla Gugino
300|2006|Few Spartans against an empire|Kick into the pit|Gerard Butler and Lena Headey
Transformers|2007|Cars that become robots|Yellow Camaro|Shia LaBeouf and Megan Fox
Ratatouille|2007|Rat becomes a chef|Paris kitchen|Patton Oswalt (voice)
Twilight|2008|Girl loves a vampire|Sparkling skin|Robert Pattinson and Kristen Stewart
WALL-E|2008|Lonely robot cleans the Earth|Plant in a boot|Ben Burtt (voice)
Slumdog Millionaire|2008|Tea boy wins a quiz show|"Kaun Banega" style|Dev Patel and Freida Pinto
Up|2009|Old man flies his house|Balloons|Edward Asner (voice)
The Hangover|2009|Friends forget a wild night|Tiger in the bathroom|Bradley Cooper and Zach Galifianakis
Despicable Me|2010|Villain adopts three girls|Minions|Steve Carell (voice)
The Hunger Games|2012|Teens fight to death on TV|Bow and arrow|Jennifer Lawrence and Josh Hutcherson
Life of Pi|2012|Boy stuck on a boat with a tiger|Richard Parker|Suraj Sharma and Irrfan Khan
Gravity|2013|Astronaut lost in space|Debris|Sandra Bullock and George Clooney
The Wolf of Wall Street|2013|Crooked stockbroker's wild life|"Sell me this pen"|Leonardo DiCaprio and Margot Robbie
John Wick|2014|Retired killer avenges his dog|Pencil|Keanu Reeves and Willem Dafoe
Deadpool|2016|Joking hero in a red mask|Talks to the audience|Ryan Reynolds and Morena Baccarin
La La Land|2016|Jazz pianist and an actress|Yellow dress dance|Ryan Gosling and Emma Stone
Moana|2016|Island girl sails across the ocean|Demigod|Dwayne Johnson and Auli'i Cravalho (voices)
The Jungle Book|2016|Boy raised by wolves|Bare Necessities|Neel Sethi and Bill Murray (voice)
Wonder Woman|2017|Amazon princess in World War I|Golden lasso|Chris Pine and Gal Gadot
It|2017|Clown terrifies kids|Red balloon|Bill Skarsgård and Sophia Lillis
`, 'English'),
  Tamil: parse(`
Baashha|1995|Auto driver with a don's past|Flashback|Rajinikanth and Nagma
Enthiran|2010|Robot falls in love|Chitti|Rajinikanth and Aishwarya Rai
Nayakan|1987|Slum boy becomes a don|Dharavi|Kamal Haasan and Saranya
Sivaji|2007|NRI fights black money|One rupee|Rajinikanth and Shriya
Muthu|1995|Loyal servant is the real owner|Japan|Rajinikanth and Meena
Padayappa|1999|Rejected woman seeks revenge|Swing|Rajinikanth and Soundarya
Anniyan|2005|Lawyer with three personalities|Garuda Puranam|Vikram and Sadha
Indian|1996|Old freedom fighter kills the corrupt|Belt knife|Kamal Haasan and Manisha Koirala
Thuppakki|2012|Army man hunts sleeper cells|Holiday|Vijay and Kajal
Mersal|2017|Three roles, one hospital revenge|Magician|Vijay and Samantha
Master|2021|Drunk professor in a juvenile home|Bangle|Vijay and Malavika Mohanan
Leo|2023|Cafe owner with a hidden past|Hyena|Vijay and Trisha
Vikram|2022|Agent hunts a drug lord|Rolex|Kamal Haasan and Fahadh Faasil
Kaithi|2019|Prisoner drives a truck all night|Biryani bucket|Karthi (no heroine)
Ghilli|2004|Kabaddi player saves a girl|Madurai|Vijay and Trisha
Mankatha|2011|Bad cop plans a heist|Grey hair|Ajith and Trisha
Ponniyin Selvan|2022|Chola throne conspiracy|Kalki's novel|Vikram and Aishwarya Rai
Jailer|2023|Retired officer hunts for his son|Friends in every state|Rajinikanth and Ramya Krishnan
Jai Bhim|2021|Lawyer fights for a tribal woman|Custody|Suriya and Lijomol Jose
Asuran|2019|Father and son on the run|Land|Dhanush and Manju Warrier
96|2018|School lovers meet after 22 years|Yellow kurta|Vijay Sethupathi and Trisha
Vinnaithaandi Varuvaayaa|2010|Hindu boy loves a Christian girl|Alappuzha|Silambarasan and Trisha
Vaaranam Aayiram|2008|Son remembers his father|Guitar on a train|Suriya and Simran
Soorarai Pottru|2020|Man starts a cheap airline|Deccan|Suriya and Aparna Balamurali
Kanchana|2011|Scared man is possessed|Transgender ghost|Raghava Lawrence and Lakshmi Rai
Chandramukhi|2005|Dancer's spirit in a palace|Snake|Rajinikanth and Jyothika
Roja|1992|Wife fights to free her husband|Kashmir|Arvind Swamy and Madhoo
Bombay|1995|Interfaith couple in riots|Twins|Arvind Swamy and Manisha Koirala
Thalapathi|1991|Friendship with a local don|Karna|Rajinikanth and Shobana
Mouna Ragam|1986|Bride can't forget her old lover|Divorce gift|Mohan and Revathi
Singam|2010|Village cop versus a city don|Roar|Suriya and Anushka
Theri|2016|Cop hides as a baker|Daughter|Vijay and Samantha
Alaipayuthey|2000|Couple marries secretly|Local train|Madhavan and Shalini
Kadhalan|1994|Student loves the governor's daughter|Dance|Prabhu Deva and Nagma
Gentleman|1993|Papad seller robs the rich|College seats|Arjun and Madhoo
Amaran|2024|Life of an army major|Mukund|Sivakarthikeyan and Sai Pallavi
Maharaja|2024|Barber looks for a stolen dustbin|Lakshmi|Vijay Sethupathi and Mamta Mohandas
Vada Chennai|2018|Carrom player pulled into gangs|Prison|Dhanush and Aishwarya Rajesh
Parasakthi|1952|Brothers and a suffering sister|Court speech|Sivaji Ganesan and Sriranjani
Veerapandiya Kattabomman|1959|Chieftain refuses tax to the British|"Vari, vatti"|Sivaji Ganesan and Padmini
Pasamalar|1961|Brother's endless love for his sister|Tears|Sivaji Ganesan and Savitri
Kadhalikka Neramillai|1964|Fake rich father comedy|Beach songs|Ravichandran and Kanchana
Server Sundaram|1964|Waiter becomes a film star|Coffee cups|Nagesh and K. R. Vijaya
Enga Veettu Pillai|1965|Twins: one timid, one brave|Whip song|M. G. Ramachandran and Saroja Devi
Aayirathil Oruvan|1965|Slaves turn pirates|Sword fights|M. G. Ramachandran and Jayalalithaa
Thiruvilaiyadal|1965|Games of Lord Shiva|Dharumi the poet|Sivaji Ganesan and Savitri
Thillana Mohanambal|1968|Nadaswaram player and a dancer|Music contest|Sivaji Ganesan and Padmini
Ulagam Sutrum Valiban|1973|Scientist's brother around the world|Expo '70|M. G. Ramachandran and Latha
16 Vayathinile|1977|Village girl dreams of a city man|"Parattai"|Kamal Haasan and Sridevi
Mullum Malarum|1978|Proud winch operator and his sister|"Kaali"|Rajinikanth and Fatafat Jayalaxmi
Ninaithale Inikkum|1979|Music band in Singapore|Head shake for yes and no|Kamal Haasan and Jaya Prada
Billa|1980|Look-alike joins a gang|Don|Rajinikanth and Sripriya
Thillu Mullu|1981|Clerk invents a twin brother|Moustache|Rajinikanth and Madhavi
Moondram Pirai|1982|Teacher cares for a girl with lost memory|Train farewell|Kamal Haasan and Sridevi
Muthal Mariyathai|1985|Old village head and a boat girl|Stone lifting|Sivaji Ganesan and Radha
Agni Natchathiram|1988|Two half-brothers fight|Harsh light|Prabhu and Karthik
Apoorva Sagodharargal|1989|Dwarf takes revenge|Circus|Kamal Haasan and Gautami
Karakattakkaran|1989|Village dancer love|Banana comedy|Ramarajan and Kanaka
Anjali|1990|Family with a special child|Kids' colony|Raghuvaran and Revathi
Michael Madana Kama Rajan|1990|Four brothers separated at birth|Quadruple role|Kamal Haasan, Khushbu and Urvashi
Chinna Thambi|1991|Innocent man ties a thali unknowingly|Possessive brothers|Prabhu and Khushbu
Captain Prabhakaran|1991|Officer hunts a sandalwood smuggler|Forest|Vijayakanth and Ramya Krishnan
Annamalai|1992|Milkman's friendship broken|Cow and challenge|Rajinikanth and Khushbu
Thevar Magan|1992|London-returned son heads a village|"Potri paadadi"|Kamal Haasan, Revathi and Gautami
Nattamai|1994|Village head's strict justice|Tree-shade court|Sarathkumar and Khushbu
Kadhal Kottai|1996|Lovers who never met|Letters|Ajith Kumar and Devayani
Ullathai Allitha|1996|Two liars woo a rich girl|"Azhagiya Laila"|Karthik and Rambha
Avvai Shanmughi|1996|Father dresses as a nanny|Iyengar maami|Kamal Haasan and Meena
Kadhal Desam|1996|Two friends love one girl|College buses|Abbas, Vineeth and Tabu
Suryavamsam|1997|Uneducated son makes his wife a collector|Bus company|Sarathkumar and Devayani
Kadhalukku Mariyadhai|1997|Lovers give up for their families|Reunited mothers|Vijay and Shalini
Arunachalam|1997|Must spend 30 crores in 30 days|Rudraksha|Rajinikanth and Soundarya
Jeans|1998|Twins must marry twins|Seven wonders|Prashanth and Aishwarya Rai
Mudhalvan|1999|Journalist rules for one day|TV interview|Arjun Sarja and Manisha Koirala
Vaali|1999|Deaf-mute twin wants his brother's wife|Double role|Ajith Kumar and Simran
Hey Ram|2000|Man plans to kill Gandhi|Partition|Kamal Haasan and Rani Mukerji
Friends|2001|Three pals and a painting job|"Contractor Nesamani"|Vijay and Suriya
Minnale|2001|Man lies about his name for love|"Vaseegara"|Madhavan and Reema Sen
Kannathil Muthamittal|2002|Adopted girl searches for her mother|Sri Lanka|Madhavan and Simran
Anbe Sivam|2003|Two strangers on a long journey|Dog and scars|Kamal Haasan and Madhavan
Saamy|2003|Tirunelveli cop|"Idli with beer"|Vikram and Trisha
Pithamagan|2003|Graveyard man finds a friend|Cremation ground|Vikram, Suriya and Laila
Kaakha Kaakha|2003|Cop loses his wife to a gangster|"Pandiya"|Suriya and Jyothika
Autograph|2004|Man invites old loves to his wedding|"Ovvoru Pookkalume"|Cheran and Sneha
Ghajini|2005|Memory resets every 15 minutes|Tattoos|Suriya and Asin
Pokkiri|2007|Hired killer is secretly a cop|Undercover|Vijay and Asin
Paruthiveeran|2007|Village rowdy loves his cousin|Tragic ending|Karthi and Priyamani
Mozhi|2007|Musician loves a deaf-mute girl|Sign language|Prithviraj and Jyothika
Chennai 600028|2007|Street cricket gangs|"Sharks and Rockers"|Jai and Shiva
Subramaniapuram|2008|Friendship and betrayal in the 80s|"Kangal Irandal"|Jai and Swathi
Dasavathaaram|2008|One actor, ten roles|Virus and idol|Kamal Haasan and Asin
Ayan|2009|Smart smuggler and customs|Diamonds|Suriya and Tamannaah
Naadodigal|2009|Friends help an eloping couple|Lost leg|Sasikumar and Ananya
Paiyaa|2010|Driver takes a girl to Mumbai|Long car ride|Karthi and Tamannaah
Boss Engira Bhaskaran|2010|Jobless man opens a tutorial|"Nanbenda"|Arya and Nayanthara
Engaeyum Eppothum|2011|Two love stories in two buses|Accident|Jai and Anjali
Nanban|2012|Three engineering friends|Hindi remake|Vijay and Ileana
Oru Kal Oru Kannadi|2012|Lazy youth and one-sided love|"Machi" comedy|Udhayanidhi Stalin and Hansika
Soodhu Kavvum|2013|Low-budget kidnappers|Imaginary girlfriend|Vijay Sethupathi and Sanchita Shetty
Jigarthanda|2014|Director follows a real gangster|Acting class|Siddharth and Bobby Simha
Velaiilla Pattadhari|2014|Jobless engineer|Moped|Dhanush and Amala Paul
Kaththi|2014|Look-alike fights for farmers|Pipelines|Vijay and Samantha
I|2015|Bodybuilder turned into a hunchback|Injection|Vikram and Amy Jackson
Kabali|2016|Ageing Malaysian don|"Neruppu da"|Rajinikanth and Radhika Apte
Vikram Vedha|2017|Cop questions a gangster with riddles|Stories|Madhavan and Vijay Sethupathi
Pariyerum Perumal|2018|Law student faces caste hate|Black dog|Kathir and Anandhi
Ratsasan|2018|Cop hunts a schoolgirl killer|Doll gift box|Vishnu Vishal and Amala Paul
Viswasam|2019|Father protects his daughter secretly|"Kannaana Kanney"|Ajith Kumar and Nayanthara
Karnan|2021|Village fights for a bus stop|Donkey and horse|Dhanush and Rajisha Vijayan
Sarpatta Parambarai|2021|North Chennai boxing clans|"Vaathiyar"|Arya and Dushara Vijayan
Doctor|2021|Emotionless surgeon rescues a girl|Kidnap gang|Sivakarthikeyan and Priyanka Mohan
Love Today|2022|Couple exchange phones for a day|Mama kutty|Pradeep Ranganathan and Ivana
`, 'Tamil'),
  Kannada: parse(`
K.G.F|2018|Boy from the slums rules gold mines|Mother's promise|Yash and Srinidhi Shetty
Kantara|2022|Villagers versus a landlord over a forest|Daiva|Rishab Shetty and Sapthami Gowda
Mungaru Male|2006|Love in the rains|Rabbit|Ganesh and Pooja Gandhi
Bangarada Manushya|1972|Man gives his life to farming|Ran for two years|Dr. Rajkumar and Bharathi
Om|1995|Priest's son becomes a gangster|Real rowdies|Shiva Rajkumar and Prema
Kirik Party|2016|Engineering students and a senior|Old car|Rakshit Shetty and Rashmika
Ulidavaru Kandanthe|2014|One murder, many versions|Tiger dance|Rakshit Shetty and Tara
Lucia|2013|Man buys a dream pill|Crowdfunding|Sathish Ninasam and Sruthi Hariharan
Apthamitra|2004|Doctor visits a haunted palace|Nagavalli|Vishnuvardhan and Soundarya
777 Charlie|2022|Lonely man's road trip|Labrador|Rakshit Shetty and Sangeetha Sringeri
Raajakumara|2017|Son takes care of old parents|Doll song|Puneeth and Priya Anand
Jogi|2005|Village boy lost in the underworld|Mother|Shiva Rajkumar and Jennifer Kotwal
Milana|2007|Couple married only on paper|Radio jockey|Puneeth and Parvathy
Ugramm|2014|Mechanic with a dark past|Mughor|Sriimurali and Haripriya
Roberrt|2021|Cook with a violent past|Son|Darshan and Asha Bhat
Vikrant Rona|2022|Cop in a scary village|3D|Sudeep and Neetha Ashok
A|1998|Film director's twisted love|One-letter title|Upendra and Chandini
Upendra|1999|Man who speaks only truth|Symbol as title|Prema and Raveena Tandon
Nagarahaavu|1972|Angry student and his teacher|Chitradurga|Vishnuvardhan and Aarathi
Premaloka|1987|Musical college romance|Motorbike|Ravichandran and Juhi Chawla
Mufti|2017|Cop goes undercover with a don|Black shirt|Sriimurali and Shanvi Srivastava
Googly|2013|Student misjudges his girlfriend|Cricket ball|Yash and Kriti Kharbanda
Mr. and Mrs. Ramachari|2014|Couple full of ego|Vishnuvardhan tattoo|Yash and Radhika Pandit
Krantiveera Sangolli Rayanna|2012|Warrior fights the British|Kittur|Darshan and Nikita Thukral
RangiTaranga|2015|Novelist in a mysterious village|Yakshagana|Nirup Bhandari and Radhika Narayan
U Turn|2016|Reporter traces a flyover mystery|Moved bricks|Roger Narayan and Shraddha Srinath
Gaalipata|2008|Three friends visit a village|Kite|Ganesh and Daisy Bopanna
America America|1997|Friends in a love triangle|USA|Ramesh Aravind and Hema Prabhath
Kurukshetra|2019|Epic war from Duryodhana's side|Mace|Darshan and Meghana Raj
Kaatera|2023|Farm workers fight for land|Blacksmith|Darshan and Aradhana Ram
Bedara Kannappa|1954|Hunter gives his eyes to Shiva|First film of Annavru|Dr. Rajkumar and Pandari Bai
School Master|1958|Retired teacher neglected by his sons|Teacher's house|B. R. Panthulu and M. V. Rajamma
Satya Harishchandra|1965|King who never lies|Graveyard guard|Dr. Rajkumar and Pandari Bai
Sri Krishnadevaraya|1970|Vijayanagara emperor|Hampi|Dr. Rajkumar and Bharathi
Kasturi Nivasa|1971|Generous man loses everything|Matchbox, dove|Dr. Rajkumar and Jayanthi
Sharapanjara|1971|Woman returns from a mental hospital|"Kaveri"|Kalpana and Gangadhar
Gandhada Gudi|1973|Forest officer against smugglers|"Naavaaduva Nudiye"|Dr. Rajkumar and Kalpana
Edakallu Guddada Mele|1973|Lonely officer's wife|Hill caves|Jayanthi and Chandrashekar
Sampathige Savaal|1974|Village hero tames a rich girl|Buffalo song|Dr. Rajkumar and Manjula
Bhootayyana Maga Ayyu|1974|Cruel landlord's son and a farmer|Pickle eating|Vishnuvardhan and Lokesh
Mayura|1975|Kadamba prince fights the Pallavas|Lion fight|Dr. Rajkumar and Manjula
Shankar Guru|1978|Triple role with a father|Kashmir|Dr. Rajkumar and Jayamala
Kittur Chennamma|1961|Queen fights the British|Adopted heir|B. Saroja Devi and Rajkumar
Geetha|1981|College singer and a dying girl|"Jotheyali"|Shankar Nag and Akshata Rao
Chalisuva Modagalu|1982|Lawyer's lost love|Moving sky in title song|Dr. Rajkumar and Ambika
Havina Hede|1981|Man raised with snakes|Cobra|Dr. Rajkumar and Sulakshana
Haalu Jenu|1982|Poor man nurses his sick wife|Cancer|Dr. Rajkumar and Madhavi
Bandhana|1984|Surgeon loves a married woman|Piano and glass|Vishnuvardhan and Suhasini
Accident|1985|Rich boy kills footpath sleepers|Night drive|Shankar Nag and Anant Nag
Auto Raja|1980|Kind three-wheeler driver|Shankar craze|Shankar Nag and Gayatri
Minchina Ota|1980|Car thieves escape from jail|Rain and jail break|Shankar Nag and Anant Nag
Anand|1986|College boy in love|Shivanna's debut|Shiva Rajkumar and Sudharani
Rathasapthami|1986|Village love|Pots and river|Shiva Rajkumar and Asha Rani
Bettada Hoovu|1985|Poor boy buys a book for his family|Flowers|Puneeth Rajkumar and Padma Vasanthi
Ranadheera|1988|Musician loves a don's sister|Saxophone|Ravichandran and Khushbu
Anjada Gandu|1988|City boy wins a village|Fearless|Ravichandran and Khushbu
Sangliyana|1988|Undercover supercop|Real police officer|Shankar Nag and Bhavya
Nanjundi Kalyana|1989|Man tames an arrogant girl|Family debut|Raghavendra Rajkumar and Malashri
Gajapathi Garvabhanga|1989|Villagers against a proud landlord|Comedy pair|Raghavendra Rajkumar and Malashri
Ganeshana Maduve|1990|Tenants who fight but love by letters|Vathara|Anant Nag and Vinaya Prasad
Udbhava|1990|Stone god planted on a road|Fake temple|Anant Nag
Golmaal Radhakrishna|1990|Lying clerk comedy|Two wives trouble|Anant Nag and Chandrika
C.B.I. Shankar|1989|Detective case|Investigator|Auto Raja star and Suman Ranganathan
Ramachaari|1991|Innocent village singer marries a rich girl|"Yaarivalu"|Ravichandran and Malashri
Jeevana Chaitra|1992|Man fights liquor in his village|Himalaya song|Dr. Rajkumar and Madhavi
Halli Meshtru|1992|Village teacher romance|Rural school|Ravichandran and Bindiya
Aakasmika|1993|Cop with a tragic love|"Huttidare Kannada Naadalli"|Dr. Rajkumar and Madhavi
Mysore Mallige|1992|Poet's sweet marriage|K. S. Narasimhaswamy|Girish Karnad and Sudharani
Samskara|1970|Who will cremate an outcaste brahmin|Plague|Girish Karnad and Snehalata Reddy
Halunda Tavaru|1994|Adopted son-in-law's love for a family|"Yella shilpagaligu"|Vishnuvardhan and Sithara
Janumada Jodi|1996|Love across caste in a village|"Mani mani"|Shiva Rajkumar and Shilpa
Nammoora Mandara Hoove|1996|Tape-recorded folk songs bring love|Uttara Kannada|Shiva Rajkumar, Ramesh and Prema
Sipayi|1996|Village boy and a mega guest star|Chiranjeevi|Ravichandran and Soundarya
Yajamana|2000|Eldest brother sacrifices for family|Big family|Vishnuvardhan and Prema
Surya Vamsha|1999|Rejected son makes his wife an officer|"Sevanthiye"|Vishnuvardhan and Isha Koppikar
Kotigobba|2001|Quiet man was once a don|Billionaire word|Vishnuvardhan and Priyanka
Chandramukhi Pranasakhi|1999|Letters in someone else's name|Radio|Ramesh Aravind and Prema
Sparsha|2000|Love and duty|"Chandakinta chanda"|Sudeep and Rekha
Huchcha|2001|Mad lover with a shaved head|Asylum|Sudeep and Rekha
Majestic|2002|Rowdy forced to fall in love|Bus stand area|Darshan and Sparsha Rekha
Kariya|2003|Don in love|One-year run|Darshan and Abhinayashree
Kalasipalya|2004|Market rowdy|"Dagar"|Darshan and Rakshita
Appu|2002|Constable's son loves commissioner's daughter|Power Star's launch|Puneeth Rajkumar and Rakshita
Abhi|2003|Hindu-Muslim love|Mother's past|Puneeth Rajkumar and Ramya
Excuse Me|2003|Singer in love|"Brahma Vishnu Shiva"|Ajay Rao, Sunil Raoh and Ramya
Amrithadhare|2005|Young married couple's last days|Amitabh cameo|Dhyan and Ramya
Nenapirali|2005|Two girls and one romantic|Mysuru|Prem and Vidya Venkatesh
Autograph|2006|Man meets his old loves|School love|Sudeep and Meena
Duniya|2007|Poor labourer enters crime|"Kariya I love you"|Black Cobra Vijay and Rashmi
Cheluvina Chittara|2007|School girl loves a mechanic|Garage|Ganesh and Amulya
Aa Dinagalu|2007|True Bangalore underworld|Oil Kumar|Chethan and Archana
Moggina Manasu|2008|Four girls in PU college|Teen friendship|Yash and Radhika Pandit
Junglee|2009|Rowdy love|"Hale paathre"|Duniya Vijay and Aindrita Ray
Manasaare|2009|Love in a mental asylum|Butterfly|Diganth and Aindrita Ray
Pancharangi|2010|Beach-house matchmaking|"Lifu ishtene"|Diganth and Nidhi Subbaiah
Super|2010|Future India where Kannada rules|Hand-symbol title|Upendra and Nayanthara
Jackie|2010|Small-time crook against traffickers|"Shiva antha"|Puneeth Rajkumar and Bhavana
Aptharakshaka|2010|Haunted again by Nagavalli|Last film of Sahasasimha|Vishnuvardhan and Vimala Raman
Saarathi|2011|Auto driver returns to his village|Horse|Darshan and Deepa Sannidhi
Kempe Gowda|2011|Honest cop|"Aarmugam"|Sudeep and Ragini
Paramathma|2011|Carefree soul in love|Aircraft skydive|Puneeth Rajkumar and Deepa Sannidhi
Addhuri|2012|Couple relive their love before parting|"Ammate"|Dhruva Sarja and Radhika Pandit
Edegarike|2012|Hitman and his target girl|Journey to Sakleshpur|Adithya and Akanksha
Drama|2012|Fake-corpse youth adventure|"Bombe"|Yash and Radhika Pandit
Rajahuli|2013|Village youth and a caste romance|Mandya|Yash and Meghana Raj
Bajarangi|2013|Man protects people from a sorcerer|Hanuman medicine|Shiva Rajkumar and Aindrita Ray
Bulbul|2013|Family man and his bird-like girl|Dimple Queen's debut|Darshan and Rachita Ram
Godhi Banna Sadharana Mykattu|2016|Son searches for his father with Alzheimer's|Missing poster|Anant Nag and Rakshit Shetty
Thithi|2015|Grandfather's death ceremony|Century Gowda|Thammegowda and Pooja
Tagaru|2018|Cop hunts gangsters|"Daali"|Shiva Rajkumar and Bhavana
Bell Bottom|2019|80s village detective|Retro trousers|Rishab Shetty and Hariprriya
Avane Srimannarayana|2019|Funny cop hunts a drama troupe's treasure|"Hands up"|Rakshit Shetty and Shanvi
Love Mocktail|2020|Man remembers three loves|"Nidhima"|Darling Krishna and Milana Nagaraj
Garuda Gamana Vrishabha Vahana|2021|Two friends rule Mangaluru|Three gods in title|Raj B. Shetty and Rishab Shetty
Salaga|2021|Underworld feud|Lone elephant|Duniya Vijay and Sanjana Anand
Sapta Saagaradaache Ello|2023|Man goes to jail for his rich boss|Blue sea dream|Rakshit Shetty and Rukmini Vasanth
`, 'Kannada'),
};

const MUSIC: Record<Industry, EveryoneCard[]> = {
  Telugu: parse(`
Naatu Naatu|RRR|Fast dance battle|Suspenders
Srivalli|Pushpa|Lover's praise|Slipper step
Oo Antava|Pushpa|Item song|Samantha
Butta Bomma|Ala Vaikunthapurramuloo|Cute love song|Glass-door dance
Samajavaragamana|Ala Vaikunthapurramuloo|Soft romance|Legs
Ramuloo Ramulaa|Ala Vaikunthapurramuloo|Party dance|Folk
Inkem Inkem Inkem Kaavaale|Geetha Govindam|Dreamy melody|Sid Sriram
Rangamma Mangamma|Rangasthalam|Village flirting|Samantha
Dhivara|Baahubali|Heroic climb|Waterfall
Abbanee Tiyyani Debba|Jagadeka Veerudu Athiloka Sundari|Classic duet|Ilaiyaraaja
Ringa Ringa|Arya 2|Item song|Salman's remake
Aa Ante Amalapuram|Arya|Item song|Train
Kurchi Madathapetti|Guntur Kaaram|Mass dance|Viral old man
Pilla Raa|RX 100|Painful love|Bike
Vachinde|Fidaa|Telangana folk dance|Sai Pallavi
Kevvu Keka|Gabbar Singh|Item song|Police station
Bangaru Kodi Petta|Gharana Mogudu|Dance duet|Remixed by the son
Ee Hridayam|Ye Maaya Chesave|Soft love|A. R. Rahman
Nee Kannu Neeli Samudram|Uppena|Beach love|Hindi lines
Blockbuster|Sarrainodu|Mass party|Anjali
Cinema Choopistha Mava|Race Gurram|Mass dance|Threat
Chuttamalle|Devara|Beach romance|Janhvi
Vivaha Bhojanambu|Mayabazar|Food song|Laddus
Sankara Nadasareerapara|Sankarabharanam|Classical devotion|Rain
Mind Block|Sarileru Neekevvaru|Mass dance|Lungi
Dimaak Kharaab|iSmart Shankar|Mass item dance|Old City slang
Maguva Maguva|Vakeel Saab|Respect for women|Sid Sriram
Inthandham|Sita Ramam|Praising beauty|Palace
Dole Dole|Pokiri|Opening dance|Beach
Godari Gattu|Sankranthiki Vasthunam|Husband-wife duet|Ramana Gogula
Dosti|RRR|Friendship anthem|Bridge rescue
Komuram Bheemudo|RRR|Tortured rebel's song|Whip
Etthara Jenda|RRR|Festive flag dance|Alia
Saami Saami|Pushpa|Village flirting|Hip step
Daakko Daakko Meka|Pushpa|Raw folk philosophy|Goat
Eyy Bidda Idhi Naa Adda|Pushpa|Mass swagger|My territory
Pushpa Pushpa|Allu Arjun sequel (2024)|Hero's name chant|Shoe step
Sooseki|Pushpa 2|Couple song|Angaaron
Kissik|Pushpa 2|Item song|Selfie click
Peelings|Pushpa 2|Wild couple dance|Malayalam lines
Saahore Baahubali|Prabhas epic (2017)|Royal praise|Elephant
Hamsa Naava|Baahubali 2|Dreamy romance|Swan ship
Mamatala Talli|Baahubali|Mother's praise|Shivalinga
Pacha Bottasi|Baahubali|Romance with body art|Tattoo
Manohari|Baahubali|Bar dance|Three dancers
Panchadara Bomma|Magadheera|Sweet love chase|Sugar doll
Dheera Dheera|Magadheera|Royal romance|Warrior
Nuvvunte Chaley|Andhra King Taluka|Soft love|Superstar's fan
Yenti Yenti|Geetha Govindam|Bridal melody|Village house
Yem Sandeham Ledu|Oohalu Gusagusalade|Gentle melody|No doubt
Choosi Chudangane|Chalo|Love at first look|Campus
Aradhya|Kushi (2023)|Married-couple melody|Sanskrit-like chorus
Na Roja Nuvve|Kushi (2023)|Love song made of film titles|Kashmir
Samayama|Hi Nanna|Gentle love|Time
Chamkeela Angeelesi|Dasara|Village wedding fun|Shiny shirt
Adiga Adiga|Ninnu Kori|Lost-love melody|Vizag
Undiporaadhey|Hushaaru|Heartbreak plea|Stay back
Vellipomaakey|Sahasam Swasaga Sagipo|Don't-go melody|Road trip
Neeli Neeli Aakasam|30 Rojullo Preminchadam Ela|Gifting the sky|Blue
Nee Kallalona|Jai Lava Kusa|Romance|Eyes
Adhento Gaani Vunnapaatuga|Jersey|Sudden love|Cricketer
Priyathama Priyathama|Majili|Silent wife's love|Railway quarters
Evo Evo Kalale|Love Story|Joy of dance|Rain
Saranga Dariya|Love Story|Folk dance|Black jacket
Hey Pillagaada|Fidaa|Village girl's crush|Tractor
Oosupodu|Fidaa|Restless heart|Bansuwada
Yenno Ratrulosthayi|Dharma Kshetram|Night romance|Remade in Amigos
Jai Balayya|Akhanda|Hero-praise dance|Crowd chant
Subhalekha Rasukunna|Kondaveeti Donga|Classic duet|Wedding card
Sandhepoddula Kaada|Abhilasha|Evening duet|Death-row lawyer film
Navvindi Malle Chendu|Abhilasha|"Yureka" dance|Laughing jasmine
Yamaho Nee Yama Yama|Jagadeka Veerudu Athiloka Sundari|Playful duet|"Brahmanda"
Andam Hindolam|Yamudiki Mogudu|80s disco duet|Raga name
Ramma Chilakamma|Choodalani Vundi|Folk flirting|Parrot
Dayi Dayi Damma|Indra|Fast duet|Veena step
Radhe Govinda|Indra|Duet|Krishna's name
Ammadu Let's Do Kummudu|Khaidi No. 150|Mass comeback dance|Crane shoes
Poonakaalu Loading|Waltair Veerayya|Frenzy dance|Two stars
Boss Party|Waltair Veerayya|Lungi mass dance|Port
O Papa Lali|Geethanjali|Lullaby of love|Fog
Aamani Padave|Geethanjali|Sad spring song|Hill trees
Botany Paatamundi|Shiva|College fun|Bunking class
Greekuveerudu|Ninne Pelladata|Dream-man song|Girls' bedroom
Kanne Pettaro|Hello Brother|Playful duet|Twins film
Laahe Laahe|Acharya|Temple folk dance|Goddess
Jamu Rathiri|Kshana Kshanam|Jungle lullaby|Robber's bag
Jala Jala Jalapatham|Uppena|Waterfall romance|Boat
Malli Malli Idi Raani Roju|Rakshasudu|Love duet|Once-only day
Priya Raagale|Hello Brother|Evergreen duet|Ramya Krishnan
Ye Mera Jaha|Kushi|Hindi-style youth song|Kolkata
Ammaye Sannaga|Kushi|College romance|Guitar
Aaduvari Matalaku|Kushi|Old song remixed|"No" means yes
Akasam Ammayaithe|Gabbar Singh|Sky-like girl|Switzerland
Dekho Dekho Gabbar Singh|Pawan Kalyan cop film (2012)|Cop's entry song|Red towel
Bapu Gari Bomma|Attarintiki Daredi|Beauty praise|Painter
Aaradugula Bullet|Attarintiki Daredi|Heroic entry|Six feet
La La Bheemla|Pawan Kalyan and Rana film (2022)|Tribal roar|Tiger
Gala Gala Paaruthunna|Pokiri|River-flow melody|Lift
Ippatikinka Naa Vayasu|Pokiri|Item song|Sixteen
Pilla Gaali Allari|Athadu|Village joy|Naughty breeze
Cheppave Chirugaali|Okkadu|Night freedom song|Charminar
Alanati Ramachandrudu|Murari|Wedding song|Every marriage video
Nijanga Nenena|Kotha Bangaru Lokam|Teen first love|College picnic
Arey Rey|Happy Days|Friends' melody|Engineering college
Something Something|Nuvvostanante Nenoddantana|Flirty song|English phrase
Nuvve Nuvve Kaavalantundi|Tarun and Richa film (2000)|Longing for a friend|Childhood
Mellaga Karagani|Varsham|Rain love|Melting
Langa Voni|Varsham|Rain dance|Half sari
Feel My Love|Arya|One-sided proposal|Train
Uppenantha|Arya 2|Tsunami-like love|Ocean
Top Lesi Poddi|Iddarammayilatho|Party dance|Spain
Seeti Maar|DJ: Duvvada Jagannadham|Whistle dance|Remade for Radhe
Telusa Telusa|Sarrainodu|Soft romance|MLA
Oka Laila Kosam|Chakradhari|Vintage love wandering|Reused as a film title
Chitapata Chinukulu|Aatma Balam|Rain classic|Black-and-white umbrella
Aakasam Enatido|Nireekshana|Poetic melody|Tribal love
`, 'Telugu'),
  Hindi: parse(`
Chaiyya Chaiyya|Dil Se|Sufi dance|Train roof
Tum Hi Ho|Aashiqui 2|Deep love|Jacket in the rain
Kesariya|Brahmastra|Romance|Varanasi
Munni Badnaam Hui|Dabangg|Item song|Balm
Sheila Ki Jawani|Tees Maar Khan|Item song|Katrina
Chikni Chameli|Agneepath|Item song|Katrina
Gerua|Dilwale|Grand romance|Iceland
Lungi Dance|Chennai Express|Party song|Rajinikanth tribute
London Thumakda|Queen|Wedding dance|Punjabi aunties
Jai Ho|Slumdog Millionaire|Victory dance|Oscar
Mehbooba Mehbooba|Sholay|Campfire dance|R. D. Burman
Yeh Dosti|Sholay|Friendship|Sidecar
Tujhe Dekha To|Dilwale Dulhania Le Jayenge|Romance|Yellow field
Mehndi Laga Ke Rakhna|Dilwale Dulhania Le Jayenge|Wedding tease|Green lehenga
Dola Re Dola|Devdas|Classical dance-off|Red and white sarees
Bole Chudiyan|Kabhi Khushi Kabhie Gham|Festival family dance|Kareena
Ek Do Teen|Tezaab|Stage dance|Counting
Choli Ke Peeche|Khal Nayak|Folk item song|Ban demand
Channa Mereya|Ae Dil Hai Mushkil|Heartbreak|Someone else's wedding
Badtameez Dil|Yeh Jawaani Hai Deewani|Party song|Blue bow tie
Balam Pichkari|Yeh Jawaani Hai Deewani|Festival song|Colours
Ghungroo|War|Beach party|Pole
Besharam Rang|Pathaan|Beach song|Saffron
Chaleya|Jawan|Romance|Arms again
Kajra Re|Bunty Aur Babli|Item song|Three Bachchans
Aal Izz Well|3 Idiots|Hostel fun|Hand on heart
Kala Chashma|Baar Baar Dekho|Wedding dance|Punjabi hit
Tip Tip Barsa Pani|Mohra|Rain song|Yellow saree
Lag Jaa Gale|Woh Kaun Thi?|Old melody|Lata Mangeshkar
Pyar Kiya To Darna Kya|Mughal-E-Azam|Bold court dance|Mirrors
Dum Maro Dum|Hare Rama Hare Krishna|Hippie song|Smoke
Apna Time Aayega|Gully Boy|Rap|Mumbai streets
Gallan Goodiyaan|Dil Dhadakne Do|Family party|One long shot
Raataan Lambiyan|Shershaah|Soft romance|Army captain
Pehla Nasha|Jo Jeeta Wohi Sikandar|Young love|Slow motion
Papa Kehte Hain|Qayamat Se Qayamat Tak|College farewell|Guitar
Awaara Hoon|Raj Kapoor film (1951)|Wanderer's song|Russia
Mera Joota Hai Japani|Shree 420|Cheerful patriot|Shoes and red cap
Pyar Hua Iqrar Hua|Shree 420|Rain romance|One umbrella
Aa Chal Ke Tujhe|Door Gagan Ki Chhaon Mein|Hopeful lullaby|Yodeller
Ajeeb Dastan Hai Yeh|Dil Apna Aur Preet Parai|Bittersweet boat party|Nurse
Gaata Rahe Mera Dil|Guide|Romantic hill duet|Tourist man
Aaj Phir Jeene Ki Tamanna Hai|Guide|Freedom song|Hay truck, clay pot
Yeh Chand Sa Roshan Chehra|Kashmir Ki Kali|Beauty praise|Shikara
Chahe Koi Mujhe Junglee Kahe|Shammi Kapoor film (1961)|Wild snow song|"Yahoo!"
O Haseena Zulfonwali|Teesri Manzil|Club dance|Drummer
Mere Sapno Ki Rani|Aradhana|Jeep flirting|Toy train
Roop Tera Mastana|Aradhana|Sensual single shot|Fireplace
Kabhi Kabhie Mere Dil Mein|Amitabh poet film (1976)|Poet's love|Mukesh
Zindagi Ek Safar Hai Suhana|Andaz|Bike joy|Yodelling
Chingari Koi Bhadke|Amar Prem|Sad boat song|Hooghly
Pal Pal Dil Ke Paas|Blackmail|Love letters|Dharmendra
Ek Ladki Bheegi Bhaagi Si|Chalti Ka Naam Gaadi|Wet girl at a garage|Spanner beats
Mere Samne Wali Khidki Mein|Padosan|Window love|Hidden singer
Khaike Paan Banaras Wala|Don|Village swagger|Bhang
My Name Is Anthony Gonsalves|Three-brothers film (1977)|Comic party entry|Giant Easter egg
Rang Barse|Silsila|Holi song|Bhang
Inteha Ho Gayi Intezaar Ki|Sharaabi|Waiting for love|Late arrival
In Aankhon Ki Masti|Umrao Jaan|Ghazal|Courtesan's eyes
Om Shanti Om|Karz|70s stage disco|Giant record
I Am a Disco Dancer|Mithun film (1982)|80s anthem|"Jimmy"
Yaad Aa Raha Hai|Disco Dancer|Sad disco|Gold chains
Aap Jaisa Koi|Qurbani|Disco|Nazia Hassan
Hawa Hawai|Mr. India|Comic gibberish dance|Gold costume
Kaate Nahin Kat Te|Mr. India|Blue sari rain|Invisible hero
Mere Haathon Mein|Chandni|Wedding dance|Nine bangles
Dhak Dhak Karne Laga|Beta|Heartbeat dance|Orange sari
Didi Tera Devar Deewana|Hum Aapke Hain Koun..!|Baby shower tease|Purple sari
Dil Deewana|Maine Pyar Kiya|First love|S. P. Balasubrahmanyam
Kabootar Ja Ja|Maine Pyar Kiya|Message of love|White bird
Dheere Dheere Se|Aashiqui|Soft romance|Remade by Honey Singh
Baazigar O Baazigar|Shah Rukh and Kajol film (1993)|Couple song|Mask
Yeh Kaali Kaali Aankhen|Baazigar|Stage dance|Eyes
Jaadu Teri Nazar|Darr|Obsession song|Stalker
Ek Ladki Ko Dekha|1942: A Love Story|List of comparisons|Like a rose
Rimjhim Rimjhim|1942: A Love Story|Rain duet|R. D. Burman's last
Sandese Aate Hain|Border|Soldiers' letters|Desert
Pardesi Pardesi|Raja Hindustani|Farewell folk song|Taxi driver
Koi Mil Gaya|Kuch Kuch Hota Hai|College party|Pink dress
Tum Paas Aaye|Kuch Kuch Hota Hai|First feelings|Scotland
Suraj Hua Maddham|Kabhi Khushi Kabhie Gham|Desert dream duet|Pyramids
Taal Se Taal Mila|Aishwarya musical (1999)|Rain and rhythm|Coke bottle
Nimbooda Nimbooda|Hum Dil De Chuke Sanam|Folk dance|Lemon
Ek Pal Ka Jeena|Kaho Naa... Pyaar Hai|Club dance|Arm-wave step
Har Ghadi|Kal Ho Naa Ho|Live-today song|Brooklyn Bridge
Koi Kahe|Dil Chahta Hai|Party with friends|Goa trio
Yeh Jo Des Hai Tera|Swades|Homesick song|Shehnai
Main Yahaan Hoon|Veer-Zaara|Imagined lover|Prison
Beedi|Omkara|Rustic item song|Lighting with heart's fire
Dhoom Machale|Bike-robbers film (2004)|Biker club song|Superbikes
Mauja Hi Mauja|Jab We Met|End-credits bhangra|Mika
Tum Se Hi|Jab We Met|Seeing her everywhere|Mohit Chauhan
Jashn-E-Bahaaraa|Jodhaa Akbar|Quiet royal romance|Garden
Masakali|Delhi-6|Bird's freedom|Pigeon on head
Tujh Mein Rab Dikhta Hai|Shah Rukh and Anushka film (2008)|Love as God|Golden Temple
Kun Faya Kun|Rockstar|Sufi prayer|Nizamuddin
Nagada Sang Dhol|Goliyon Ki Raasleela Ram-Leela|Navratri garba|Red lehenga
Malhari|Bajirao Mastani|Victory dance|"Vaat lavli"
Ghoomar|Padmaavat|Rajasthani palace dance|Lamps
Agar Tum Saath Ho|Tamasha|Break-up conversation|Alka Yagnik
Kabira|Yeh Jawaani Hai Deewani|Friend's wedding|Mystic poet
Senorita|Zindagi Na Milegi Dobara|Spanish street dance|Three friends sing
Zinda|Bhaag Milkha Bhaag|Training anthem|Alive
Selfie Le Le Re|Bajrangi Bhaijaan|Crowd dance|Hanuman
Ae Watan|Raazi|Patriotic school song|Spy bride
Teri Mitti|Kesari|Soldier's sacrifice|Mustard, soil
Bekhayali|Kabir Singh|Angry heartbreak|Bullet bike
Jhoome Jo Pathaan|Shah Rukh spy film (2023)|Party dance|Long hair and abs
Arjan Vailly|Animal|Punjabi warrior beat|Axe fight
What Jhumka?|Rocky Aur Rani Kii Prem Kahaani|Earring dance|Bareilly
Aaj Ki Raat|Stree 2|Item dance|Green dress
Tauba Tauba|Bad Newz|Hook-step craze|Karan Aujla
`, 'Hindi'),
  English: parse(`
Shape of You|Ed Sheeran|Dance pop|Bar
Perfect|Ed Sheeran|Wedding slow dance|Barefoot
Baby|Justin Bieber|Teen love|Bowling alley
Thriller|Michael Jackson|Spooky dance|Zombies
Billie Jean|Michael Jackson|Groovy denial|Moonwalk
Beat It|Michael Jackson|Rock dance|Gang fight
Believer|Imagine Dragons|Power anthem|Pain
Hello|Adele|Sad phone call|Flip phone
Rolling in the Deep|Adele|Angry breakup|Glasses of water
Someone Like You|Adele|Sad piano|Ex got married
Happy|Pharrell Williams (Despicable Me 2)|Feel-good|Minions
Uptown Funk|Bruno Mars|Retro party|Pink jacket
Love Story|Taylor Swift|Fairytale romance|Shakespeare
Shake It Off|Taylor Swift|Ignoring haters|Ballet
Blank Space|Taylor Swift|Crazy girlfriend|Starbucks lovers
Bohemian Rhapsody|Queen|Rock opera|Mama
We Will Rock You|Queen|Stadium chant|Stomp stomp clap
Hotel California|Eagles|Classic rock|Can never leave
Imagine|John Lennon|Peace|White piano
Hey Jude|The Beatles|Comforting singalong|Na na na
My Heart Will Go On|Celine Dion (Titanic)|Epic love|Ship
Waka Waka|Shakira|Football anthem|South Africa
Hips Don't Lie|Shakira|Latin dance|Belly
Poker Face|Lady Gaga|Dance pop|Casino
Firework|Katy Perry|Self-belief|Plastic bag
Roar|Katy Perry|Power anthem|Tiger
Smack That|Akon|Club song|Eminem
Faded|Alan Walker|Sad electronic|Hoodie and mask
Let Her Go|Passenger|Regret|Missing the sun
Closer|The Chainsmokers|Ex meets ex|Roommate's mattress
Sugar|Maroon 5|Sweet love|Surprise weddings
Blinding Lights|The Weeknd|80s synth|Red suit
Levitating|Dua Lipa|Disco pop|Space
Flowers|Miley Cyrus|Self-love|Gold dress
Barbie Girl|Aqua|Plastic pop|Doll
Summer of '69|Bryan Adams|Nostalgic rock|Six-string
Lose Yourself|Eminem (8 Mile)|Motivational rap|Spaghetti
In the End|Linkin Park|Rap rock|Tried so hard
Umbrella|Rihanna|Loyal love|Rain
Dancing Queen|ABBA|Disco|Seventeen
Let It Go|Idina Menzel (Frozen)|Breaking free|Ice castle
See You Again|Wiz Khalifa (Furious 7)|Farewell|Paul Walker
Dynamite|BTS|Disco pop|Korea
Bad Guy|Billie Eilish|Whispery dark pop|"Duh"
Ocean Eyes|Billie Eilish|Dreamy ballad|Blue
As It Was|Harry Styles|Sad but dancy|Turntable stage
Watermelon Sugar|Harry Styles|Summer beach|Fruit
What Makes You Beautiful|One Direction|Boy-band crush|Beach, five boys
Senorita|Shawn Mendes and Camila Cabello|Latin romance|Miami
Havana|Camila Cabello|Latin pop|Cuba
Stitches|Shawn Mendes|Hurt by love|Needle and thread
Despacito|Luis Fonsi|Slow Spanish dance|Justin remix
Photograph|Ed Sheeran|Memories|Pocket of ripped jeans
Thinking Out Loud|Ed Sheeran|Ballroom love|When you're seventy
Bad Habits|Ed Sheeran|Party vampire|Pink suit
Sorry|Justin Bieber|Apology dance|All-girl dancers
Peaches|Justin Bieber|Chill groove|Georgia
Stay|The Kid Laroi and Justin Bieber|Fast begging|Frozen world video
Smooth Criminal|Michael Jackson|Gangster dance|45-degree lean
Black or White|Michael Jackson|Unity|Faces morphing
Heal the World|Michael Jackson|Peace|Children
Thunder|Imagine Dragons|Confident stomp|Lightning
Radioactive|Imagine Dragons|Dark anthem|New age
Demons|Imagine Dragons|Inner struggle|Hide
Set Fire to the Rain|Adele|Burning heartbreak|Wet weather
Skyfall|Adele (James Bond film)|Spy theme|007
Just the Way You Are|Bruno Mars|Sweet praise|Cassette tape
Grenade|Bruno Mars|I'd die for you|Dragging a piano
The Lazy Song|Bruno Mars|Doing nothing|Monkey masks
Counting Stars|OneRepublic|Money and dreams|Dollars
Apologize|OneRepublic|Too late|Timbaland
Viva la Vida|Coldplay|Fallen king|Bells and flag
Yellow|Coldplay|Devoted love|Beach walk
Fix You|Coldplay|Comfort|Lights will guide you home
A Sky Full of Stars|Coldplay|Festival joy|One-man band
Something Just Like This|The Chainsmokers and Coldplay|Superhero love|Achilles
Paradise|Coldplay|Dreaming girl|Elephant suit
Memories|Maroon 5|Toast to lost ones|Drinks
Girls Like You|Maroon 5|Women-filled video|Spinning circle
Moves Like Jagger|Maroon 5|Swagger|Rolling Stones
Payphone|Maroon 5|Broken love call|Spare change
Starboy|The Weeknd|Dark flex|Neon cross
Save Your Tears|The Weeknd|80s heartbreak|Strange face surgery
New Rules|Dua Lipa|Getting over an ex|Don't pick up
Don't Start Now|Dua Lipa|Moving on|Disco bass
Wrecking Ball|Miley Cyrus|Raw heartbreak|Demolition
Party in the U.S.A.|Miley Cyrus|Homesick to happy|Hands up
Rap God|Eminem|Super-fast rapping|Robot head
Love the Way You Lie|Eminem and Rihanna|Toxic couple|House on fire
The Real Slim Shady|Eminem|Mocking rap|Bleached hair
Numb|Linkin Park|Pressure|Tired of being
Diamonds|Rihanna|Shining love|Sky
We Found Love|Rihanna|Rave|Hopeless place
Work|Rihanna|Caribbean dance|Drake
God's Plan|Drake|Giving money away|A million dollars
Hotline Bling|Drake|Late-night phone|Goofy dance
Old Town Road|Lil Nas X|Country rap|Horse
Sunflower|Post Malone and Swae Lee|Mellow cartoon-hero song|Spider-Verse
Bad Romance|Lady Gaga|Weird dance pop|"Ra-ra-ah-ah-ah"
Shallow|Lady Gaga (A Star Is Born)|Stage duet|Bradley Cooper
Telephone|Lady Gaga and Beyoncé|Don't-call-me dance|Prison video
Halo|Beyoncé|Angelic love|Ring of light
Single Ladies|Beyoncé|Hand-flip dance|Ring on it
Crazy in Love|Beyoncé|Horn riff|Jay-Z
Dark Horse|Katy Perry|Egyptian magic|Cleopatra look
Teenage Dream|Katy Perry|Young love|Skin-tight jeans
Baby One More Time|Britney Spears|School corridor dance|Uniform
Toxic|Britney Spears|Spy flight pop|Air hostess
I Want It That Way|Backstreet Boys|Boy-band airport|"Tell me why"
Everybody|Backstreet Boys|Monster-mansion dance|"Backstreet's back"
Wannabe|Spice Girls|Girl-group friendship|"Zig-a-zig-ah"
Macarena|Los del Río|Hand-step party|Wedding dance
Livin' la Vida Loca|Ricky Martin|Latin party|Crazy life
Whenever, Wherever|Shakira|Mountain love|Mud crawl
I Will Always Love You|Whitney Houston (The Bodyguard)|Powerful farewell|Long high note
Like a Virgin|Madonna|80s provocation|Venice gondola
Girls Just Want to Have Fun|Cyndi Lauper|80s joy|Orange hair
Take On Me|A-ha|80s high note|Pencil sketch video
Never Gonna Give You Up|Rick Astley|80s dance|Internet prank
Wake Me Up Before You Go-Go|Wham!|80s bounce|"Jitterbug"
Careless Whisper|George Michael|Guilty romance|Saxophone
Every Breath You Take|The Police|Stalker-ish love|Watching you
Smells Like Teen Spirit|Nirvana|Grunge|Cheerleaders in a gym
Nothing Else Matters|Metallica|Metal ballad|Soft guitar
Sweet Child o' Mine|Guns N' Roses|Rock riff|Slash
November Rain|Guns N' Roses|Long rock ballad|Church wedding
Livin' on a Prayer|Bon Jovi|Working couple|Tommy and Gina
It's My Life|Bon Jovi|Live-now rock|Frank Sinatra
Eye of the Tiger|Survivor (Rocky III)|Boxing motivation|Training
Stayin' Alive|Bee Gees (Saturday Night Fever)|Disco walk|High voices
Mamma Mia|ABBA|Going back to an ex|Greek musical
Yesterday|The Beatles|Regret|Troubles far away
Let It Be|The Beatles|Calm wisdom|Mother Mary
Cheap Thrills|Sia|Free fun|Black-and-white wig
Chandelier|Sia|Wild party pain|Small girl dancing
Rockabye|Clean Bandit|Single mother|Lullaby
Butter|BTS|Smooth dance pop|Toast spread
Gangnam Style|Psy|Comedy dance|Invisible horse
APT.|Rosé and Bruno Mars|Drinking-game pop|Korean flats
Espresso|Sabrina Carpenter|Flirty summer|Caffeine
Cruel Summer|Taylor Swift|Secret romance|Hot season
Anti-Hero|Taylor Swift|Self-blame|"It's me, hi"
You Belong with Me|Taylor Swift|Boy next door|Glasses and window notes
A Thousand Years|Christina Perri (Twilight)|Eternal wedding love|Vampire bride
`, 'English'),
  Tamil: parse(`
Why This Kolaveri Di|3|Funny heartbreak|Soup boys
Arabic Kuthu|Beast|Mass dance|Habibo
Rowdy Baby|Maari 2|Fun couple dance|Sai Pallavi
Vaathi Coming|Master|Entry dance|Shoulder shake
Kaavaalaa|Jailer|Item dance|Tamannaah
Hukum|Jailer|Mass warning|Tiger
Naa Ready|Leo|Mass dance|Cigarette lyrics
Pathala Pathala|Vikram|Local mass song|Sung by the hero
Munbe Vaa|Sillunu Oru Kaadhal|Soft romance|Rangoli
Chinna Chinna Aasai|Roja|Small wishes|Rahman's debut
Kaadhal Rojave|Roja|Longing|Separated couple
Urvasi Urvasi|Kadhalan|Carefree dance|Take it easy
Muqabla|Kadhalan|Dance|Invisible body
Rakkamma Kaiya Thattu|Thalapathi|Village festival dance|BBC poll
Naan Autokaaran|Baashha|Hero intro|Khaki
Oruvan Oruvan Mudhalali|Muthu|Life philosophy|Horse cart
Vennilave Vennilave|Minsara Kanavu|Night dance|Moon
Pachai Nirame|Alaipayuthey|Colours of love|Green
Nenjukkul Peidhidum|Vaaranam Aayiram|Falling in love|Guitar
Hosanna|Vinnaithaandi Varuvaayaa|Love at first sight|Church word
Appadi Podu|Ghilli|Folk dance|Trisha
Aaluma Doluma|Vedalam|Mass dance|Anirudh
Aalaporaan Thamizhan|Mersal|Tamil pride|Village wrestler
Ranjithame|Varisu|Folk dance|Rashmika
Selfie Pulla|Kaththi|Fun flirting|Phone camera
Uyire|Bombay|Painful longing|Fort by the sea
Nakka Mukka|Kadhalil Vizhunthen|Street dance|Slumdog
Manmadha Raasa|Thiruda Thirudi|Super-fast dance|Breathless
Megham Karukatha|Thiruchitrambalam|Rainy melody|Clouds
Enjoy Enjaami|Not a film song (Dhee, Arivu)|Roots and nature|Indie
Naan Aanaiyittal|Enga Veettu Pillai|Heroic whip song|If I command
Pattu Padava|Then Nilavu|Kashmir boat flirting|"Shall I sing"
Paattum Naane|Thiruvilaiyadal|Divine music contest|Five forms
Rajavin Paarvai|Anbe Vaa|Horse-carriage duet|King's glance
Senthoora Poove|16 Vayathinile|Village dreaming|Swing
Ilamai Itho Itho|Sakalakala Vallavan|New Year dance|"Hi everybody"
Kanne Kalaimaane|Moondram Pirai|Lullaby|Childlike woman
Nila Adhu Vanathumele|Nayakan|Boat dance|Moon
Thenpandi Cheemaiyile|Nayakan|Sad don theme|"Who beat you?"
Mandram Vandha|Mouna Ragam|College stage song|Mike
Nilaave Vaa|Mouna Ragam|Husband's plea|Moon
Raja Raja Cholan|Rettai Vaal Kuruvi|Romantic classic|Great king
Ilaya Nila|Payanangal Mudivathillai|Guitar melody|Young moon
Valaiyosai|Sathya|Bus romance|Bangles
Raja Kaiya Vacha|Apoorva Sagodharargal|Mechanic's dance|Car workshop
Sundari Kannal|Thalapathi|War-and-love duet|Samurai
Chinna Thayaval|Thalapathi|Young mother's sorrow|Goods train
Maanguyile Poonguyile|Karakattakkaran|Village duet|Cuckoo
Poova Eduthu|Amman Koil Kizhakale|Village love|Flowers
Inji Iduppazhagi|Thevar Magan|Whistling village love|Ginger waist
Vandhenda Paalkaaran|Annamalai|Milkman's dance|Cow
Thillana Thillana|Muthu|Dreamy glance duet|Anklets
Style Style Thaan|Baashha|Love duet|Auto
Minsara Kanna|Padayappa|Proud woman's dance|Mansion
Kikku Yerudhey|Padayappa|Drunken philosophy|Bottle
Chikku Bukku Rayile|Gentleman|Train dance|College bus chase
Ottagathai Kattikko|Gentleman|Folk duet|Camel
Mustafa Mustafa|Kadhal Desam|Friendship|Farewell day
Maya Machindra|Indian|Fantasy love|Puppets
Telephone Manipol|Indian|Fun duet|Ringing laugh
Poovukkul|Jeans|Seven wonders tour|Eiffel Tower
Kannalanae|Bombay|Wedding-house first look|Burqa
Snehithane|Alaipayuthey|Secret couple's love|Friend
Kadhal Sadugudu|Alaipayuthey|Beach love|Waves game
Vaseegara|Minnale|Rain romance|Bombay Jayashri
Yaaro Yaarodi|Alaipayuthey|Wedding tease|Folk
Kattipudi Kattipudida|Kushi|Hugging song|2000s item
O Podu|Gemini|Bar mass dance|Colony
Uyirin Uyire|Kaakha Kaakha|Beach-run love|Breeze
Ondra Renda|Kaakha Kaakha|List of wishes|Wife-to-be
Ovvoru Pookkalume|Autograph|Motivation|Blind singers
Suttum Vizhi|Ghajini|Dreamy praise|Bharathiyar line
Athiradee|Sivaji|Stylish rock duet|Wigs
Ballelakka|Sivaji|Homecoming dance|Village bellies painted
Devuda Devuda|Chandramukhi|Workers' praise|Kites
Raa Raa|Chandramukhi|Ghost dancer's call|Telugu lyrics
Dippam Dippam|Kaathuvaakula Rendu Kaadhal|Fun trio song|Two girlfriends
Adiye Kolluthey|Vaaranam Aayiram|Rock love|America
Mundhinam Parthene|Vaaranam Aayiram|Retro love at first sight|Father's youth
Ava Enna|Vaaranam Aayiram|Heartbreak street dance|"Nakku mukku" beat
Omana Penne|Vinnaithaandi Varuvaayaa|Kerala romance|Alleppey
Mannipaaya|Vinnaithaandi Varuvaayaa|Forgive-me melody|"Jessie"
Kangal Irandal|Subramaniapuram|80s glances|Shy smile
En Kadhal Solla|Paiyaa|Unspoken love|Car journey
Adada Mazhaida|Paiyaa|Rain dance|Umbrella
Venmathi Venmathiye|Minnale|Bitter love|White moon
Google Google|Thuppakki|Search-engine love|Modern couple
Oodha Colour Ribbon|Varuthapadatha Valibar Sangam|Village crush|Hair band
Danga Maari Oodhari|Anegan|Chennai kuthu|North Madras
Don'u Don'u Don'u|Maari|Local rowdy theme|Pigeons
Amma Amma|Velaiilla Pattadhari|Mother's loss|Scooter
Neruppu Da|Kabali|Don's fire theme|Suit
Marana Mass|Petta|Hero praise|Hostel warden
Verithanam|Bigil|Football mass song|Star's own voice
Singappenney|Bigil|Women's anthem|Lioness
Kutti Story|Master|Life advice|"Be happy"
Life of Ram|96|Lonely traveller|Photographer
Kaathalae Kaathalae|96|School reunion longing|Violin
Kannaana Kanney|Viswasam|Father-daughter|Eyes
Private Party|Don|College dance|Exam
Chellamma|Doctor|Peppy crush|Chocolate factory line
Badass|Leo|Hero entry|Coffee café
Matta|The Greatest of All Time|Mass dance|"GOAT"
Hey Minnale|Amaran|Army couple|Lightning
Manasilaayo|Vettaiyan|Onam-style dance|Malayalam word
Monica|Coolie|Red-dress dance|Italian actress
Golden Sparrow|Nilavuku En Mel Ennadi Kobam|Gen Z dance|Little bird
Vaa Vaathi|Dhanush film (2023)|Crush on a teacher|Sari
Mallipoo|Vendhu Thanindhathu Kaadu|Longing over phone|Jasmine
Sodakku|Thaanaa Serndha Koottam|Finger-snap dance|Fake raid
`, 'Tamil'),
  Kannada: parse(`
Salaam Rocky Bhai|K.G.F|Hero praise|Gold mine
Mehabooba|K.G.F Chapter 2|Soft romance|Ananya Bhat
Sulthan|K.G.F Chapter 2|Hero praise|Children chanting
Varaha Roopam|Kantara|Divine ritual|Copyright case
Singara Siriye|Kantara|Village love|Folk
Anisuthide|Mungaru Male|Rainy love|Sonu Nigam
Kunidu Kunidu Baare|Mungaru Male|Dance in the rain|Waterfall
Belageddu|Kirik Party|Morning crush|College corridor
Huttidare Kannada|Akasmika|State pride|Horse cart
Jothe Jotheyali|Geetha|Happy duet|Ilaiyaraaja
Bombe Helutaithe|Raajakumara|Life lesson|Doll
Ninnindale|Milana|Falling in love|Sonu Nigam
Minchagi Neenu|Gaalipata|Romantic melody|Lightning
Ra Ra Rakkamma|Vikrant Rona|Item dance|Jacqueline
Chuttu Chuttu|Raambo 2|North Karnataka folk|Village fair
Hodi Maga|Jogi|Rowdy mass song|Machete
Karabuu|Pogaru|Loud teasing song|Dhruva Sarja
Khaali Quarter|Victory|Drinking song|Empty bottle
Yenammi Yenammi|Ayogya|Village love|Vijay Prakash
Naguva Nayana|Pallavi Anupallavi|Classic romance|Mani Ratnam
Baare Baare|Nagarahaavu|Classic love call|Slow motion
Nooru Janmaku|America America|Eternal love|Hundred
Paravashanadenu|Paramathma|Soft romance|Puneeth
Dwapara|Krishnam Pranaya Sakhi|Sweet romance|Jaskaran Singh
Naadamaya|Jeevana Chaitra|Classical|National Award
Neenaade Naa|Yuvarathnaa|Soft love|Puneeth
Naavaaduva Nudiye|Gandhada Gudi|State-pride song|Forest jeep
Aagadu Endu|Bangarada Manushya|Hard-work anthem|Rocky land
Nagunaguta Nali|Bangarada Manushya|Keep-smiling song|Whatever comes
Aadisi Nodu Beelisi Nodu|Kasturi Nivasa|Life philosophy|Doll that never falls
Vedantha Helithu|Maanasa Sarovara|Poetic sorrow|"Scripture says"
Haavina Dwesha|Nagarahaavu|Angry youth song|Snake, 12 years
Kannada Naadina Veera Ramaniya|Nagarahaavu|Fort heroine's story|Obavva
Santhoshakke|Geetha|Party stage song|For happiness
Geetha Sangeetha|Shankar Nag film (1981)|Romantic duet|College band
Nagu Endide|Pallavi Anupallavi|Bright morning|"Smile, said"
Yaare Koogadali|Sampathige Savaal|Buffalo ride song|Let anyone shout
If You Come Today|Operation Diamond Racket|English meme song|"Tick tick tick"
Kaanadante Maayavaadanu|Chalisuva Modagalu|Child's voice song|Little Appu
Chandira Thanda|Chalisuva Modagalu|Love duet|Moon
Jeeva Hoovagide|Nee Nanna Gellalare|Romantic melody|Life is a flower
Haalalladaru Haaku|Devatha Manushya|Devotional|Milk or water
Ide Naadu Ide Bhashe|Thirugu Baana|State-love song|Every rebirth
Banna Nanna Olavina Banna|Bandhana|Colours of love|Doctor
Noorondu Nenapu|Bandhana|Painful memories|A hundred and one
Ee Bandhana|Vishnuvardhan doctor film (1984)|Friendship and love|Bond
Ee Bhoomi Bannada Buguri|Mahakshathriya|Life lesson|Spinning top
Thutthu Anna Thinnoke|Jimmy Gallu|Carefree poor man's song|Handful of rice
Yaarele Ninna Mechchidavanu|Premaloka|College teasing|Bike gang
Nodamma Hudugi|Premaloka|Advice to a girl|Bus
Lokave Helida Maathidu|Ranadheera|Love is immortal|Trumpet
Yaarivalu Yaarivalu|Ramachaari|Village wonder|"Who is she?"
Aakashadaage Yaaro|Ramachaari|Dream painter|Sky
Omme Ninnannu|Gaalimaathu|Soft classic|"Once, see you"
O Mallige|Anuraga Sangama|Loving husband's song|Jasmine
Hey Dinakara|Om|Prayer to the sun|Dr. Rajkumar's voice
Mani Mani Manigondu Dara|Janumada Jodi|Beads and village love|Thread
Kolumande Jangamadeva|Janumada Jodi|Folk devotional|Begging bowl
Hele Kogile|Nammoora Mandara Hoove|Bird, tell me|Tape recorder
Sevanthiye Sevanthiye|Suryavamsha|Sweet village duet|Flower
Chandakinta Chanda|Sparsha|Beauty praise|Breakout star
Usire Usire|Huchcha|Broken-heart melody|Breath
Taliban Alla Alla|Appu|Naughty love dance|Debut
Suvvi Suvvali|Mungaru Male|Joy dance|Coorg wedding
Ivanu Geleyanalla|Mungaru Male|Confused love|Not a friend
Ondu Male Billu|Chakravarthy|Rain and rainbow love|Darshan's melody
Aralutiru Jeevada Geleya|Mungaru Male|Friendship blooms|Shreya Ghoshal
Ello Maleyagide|Manasaare|Rain somewhere|Sonu Nigam
Ondu Kanasu|Manasaare|Asylum romance|Dream
Kanna Haniyondige|Manasaare|Tears|"With a teardrop"
Lifu Ishtene|Pancharangi|Life is just this|Beach
Ee Sanje Yakagide|Geleya|Evening longing|Dusk
Hale Paathre|Junglee|Scrap-dealer dance|Old vessels
Kariya I Love You|Duniya|Poor couple's romance|Dark man
Shiva Antha Hogutidde|Jackie|Bike-ride mischief|Road
Ekka Raja Rani|Jackie|Card-game dance|Ace
Kodagana Koli Nungitha|Folk (Shishunala Sharif)|Riddle folk song|Hen swallowed a monkey
Sojugada Soojumallige|Garuda Gamana Vrishabha Vahana|Dance before Shiva|Jasmine
Tagaru Banthu Tagaru|Shivanna film (2018)|Ram-fight mass song|Horns
Mental Ho Jawa|Tagaru|Crazy love|Beach
Katheyondu Helide|Kirik Party|Storyteller's love|Hostel
Thirboki Jeevana|Kirik Party|Carefree student life|Vagabond
Appa I Love You|Chowka|Thanking a father|Emotional tears
Alladsu Alladsu|Chowka|Bottle dance|Shake it
Kannu Hodiyaka|Roberrt|Wink romance|Asha Bhat
Jai Sri Ram|Roberrt|Hanuman mass song|Temple fight
Pasandaagavne|Kaatera|Village praise|Fine boy
Feel The Power|Yuvarathnaa|Hero entry|College
Oorigobba Raja|Yuvarathnaa|Hero praise|King
Toofan|K.G.F Chapter 2|Storm of a hero|Hammer
Gali Gali|K.G.F|Hindi-style item song|Mouni
Garbadhi|K.G.F|Mother's lullaby|Womb
Brahmakalasha|Kantara: Chapter 1|Divine chant|Temple
Kadalanu|Sapta Saagaradaache Ello|Lovers dream of the sea|Blue
Hands Up|Avane Srimannarayana|Funny cop song|Police surrender
Appu Dance|Raajakumara|Pure steps number|Moonwalk style
Yaaru Tiliyaru Ninna|Babruvahana|Epic war of words|Father vs son
Aaradhisuve Madanaari|Babruvahana|Serenade in disguise|Fake sage
Nammoora Yuvarani|Ramachaari|Wedding song|Princess of our town
Thraas Aakkathi|Doddmane Hudga|Hubli-style tease|Trouble
Abhimanigale Nammane Devru|Doddmane Hudga|Thanks to fans|Fans are gods
Annthamma|Mr. and Mrs. Ramachari|Bike-riding boy|Vishnu fan
Yaaralli Yaaralli|Mr. and Mrs. Ramachari|Mass dance|Tattoo
Bisilu Kudreyondu|Googly|Sad mirage song|Desert horse
Googly Gandasare|Yash film (2013)|Beware of girls|Cricket ball
Tuppa Beka Tuppa|Veera Madakari|Item song|Ghee
`, 'Kannada'),
};

const BY_CATEGORY = { heroes: HEROES, heroines: HEROINES, films: FILMS, music: MUSIC };

// The deck for what was picked on the setup screen. Empty until the choice is complete.
export function deckFor(category: Category | null, choice: Choice | null): EveryoneCard[] {
  if (!category) return [];
  if (category === 'cartoons') return CARTOONS;
  if (!choice) return [];
  const lists = BY_CATEGORY[category];
  return choice === 'Mix' ? INDUSTRIES.flatMap((i) => lists[i]) : lists[choice];
}
