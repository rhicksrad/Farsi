// A fresh listening exchange, an independent performance and a shared decision.
// Clip IDs refer to the four turns of each lesson, with the two voices alternating.
// Each quoted listening clue appears verbatim in that exchange's spoken guide.
export const missions = [
  {
    goal: "I can join someone at a café and order for both of us.",
    situation:
      "You spot a chess player at a crowded café. Introduce yourself, ask to share the table and order tea for two without sugar.",
    criteria: [
      "I gave my name.",
      "I asked to sit with the player.",
      "I ordered two teas without sugar.",
    ],
    listening: [10, 11, 14],
    question: "What does the customer check before the offer of tea?",
    answers: [
      "Is this their first visit?",
      "Is the chair free?",
      "Does the other person play chess?",
    ],
    correct: 1,
    explanation:
      "Listen for “sandali khâliye”. The first speaker suggests a table, but the customer checks the chair.",
    together:
      "You pick a seat by the window or by the chessboard. Hossein picks tea with or without sugar. Ask each other what you chose, then place the order and say where to sit.",
  },
  {
    goal: "I can select specific items and check the bill.",
    situation:
      "The vendor points to two kinds of apples. Choose three green ones, add half a kilo of rice and ask for the total.",
    criteria: [
      "I specified three green apples.",
      "I asked for half a kilo of rice.",
      "I asked how much it all cost.",
    ],
    listening: [20, 21, 26],
    question: "What has the shopper actually chosen so far?",
    answers: ["Green apples", "Red roses", "Red apples"],
    correct: 2,
    explanation:
      "“Ghermez-hâ” means the red ones. You need “sib-hâ” in the first question to know which fruit.",
    together:
      "Set a budget in dollars. Hossein sets a price per apple. Ask the price, tell him your budget and agree how many apples you can buy without going over.",
  },
  {
    goal: "I can check a route and tell someone where to stop.",
    situation:
      "You need a Persian chess book. Ask whether the bus goes to the market, request the stop by the bank and ask a bookseller where to look.",
    criteria: [
      "I checked where the bus goes.",
      "I named the bank when asking to stop.",
      "I asked where to find a chess book in Persian.",
    ],
    listening: [44, 45, 54],
    question: "Which stop has the passenger confirmed?",
    answers: ["The next stop", "The current stop", "The one by the blue door"],
    correct: 0,
    explanation:
      "“Istgâh-e ba’di” means the next stop. The rising pitch on “dar-e âbi” is a question about the blue door. Nobody confirms it.",
    together:
      "Choose the market or the bookshop. Hossein imagines one across from the bank and the other by the blue door. Tell him your destination, ask where to get off and repeat the landmark.",
  },
  {
    goal: "I can make a plan and move it to a better time.",
    situation:
      "A friend suggests a museum visit at ten on Saturday. You can only go after lunch. Suggest a different time and tell them where to wait.",
    criteria: [
      "I said when I was free.",
      "I proposed a specific afternoon time.",
      "I named a meeting spot.",
    ],
    listening: [68, 77, 78],
    question: "What time does the speaker propose?",
    answers: ["4:15", "3:45", "4:30"],
    correct: 1,
    explanation:
      "“Ye rob’ be chahâr” counts a quarter hour toward four. Listen for “be” before the hour.",
    together:
      "You and Hossein each pick two times from ten, eleven and noon. Ask about each other’s availability and settle on a time you both picked. Agree where to meet.",
  },
  {
    goal: "I can introduce someone through a shared interest.",
    situation:
      "Imagine a family photo beside a piano. Introduce someone in it, explain what they enjoy doing and ask your listener about the same interest.",
    criteria: [
      "I said how the person was related to me.",
      "I named something they enjoy.",
      "I asked a follow-up question about that interest.",
    ],
    listening: [90, 91, 74],
    question: "What does the guest want permission to do?",
    answers: ["Bring a sister", "Make a computer game", "Borrow a chess set"],
    correct: 0,
    explanation:
      "“Khâharam” is my sister. The question ends in “biâram”, asking whether the guest can bring her along.",
    together:
      "You and Hossein each think of someone who enjoys music, games or reading. Find out what the other person’s guest likes. Pick an activity that would give both guests something to talk about.",
  },
  {
    goal: "I can repair a misunderstanding on a noisy call.",
    situation:
      "A bakery calls about a cake. The line cuts out just as you hear the price. Ask them to slow down, check whether it was fifteen or fifty and give the birthday girl’s name.",
    criteria: [
      "I asked for slower speech.",
      "I said both prices clearly.",
      "I gave a name for the cake.",
    ],
    listening: [112, 105, 106],
    question: "How does the baker offer to help with the price?",
    answers: ["Say each digit separately", "Speak louder", "Speak more slowly"],
    correct: 2,
    explanation:
      "The customer asks for a repeat. “Ârumtar begam” is the baker’s offer to slow down. Listen for the comparative ending “tar”.",
    together:
      "You pick house number 15 or 50. Hossein picks a cake price of $15 or $50. Exchange the two details, then each read both back with the correct labels.",
  },
  {
    goal: "I can change a train journey and check what it will cost.",
    situation:
      "Your return train is delayed and you have a ferry to catch. Ask about the delay, request the next train and check if your ticket covers it.",
    criteria: [
      "I asked how long the delay was.",
      "I asked to take the next train.",
      "I checked the ticket or extra charge.",
    ],
    listening: [124, 127, 128],
    question: "What does the railway employee confirm?",
    answers: [
      "The delay is two hours.",
      "Another train leaves at two.",
      "The ticket covers two people.",
    ],
    correct: 1,
    explanation:
      "“Sâ’at do” gives a clock time. “Ye ghatâr-e dige” tells you what is available then.",
    together:
      "Pick the latest time you can leave. Hossein invents two departures with different fares. Ask for the options, share your deadline and choose a ticket or explain why neither works.",
  },
  {
    goal: "I can tell a short story about a journey that went wrong.",
    situation:
      "You arrived after the first goal. Tell a fan what went wrong on the way, how you finally reached the stadium and what you saw when you got there.",
    criteria: [
      "I explained why I was late.",
      "I put two past actions in order.",
      "I described one thing I saw at the match.",
    ],
    listening: [153, 142, 143],
    question: "When did the speaker realize the bag was missing?",
    answers: [
      "On seeing the sea",
      "On getting off the bus",
      "On hearing the final whistle",
    ],
    correct: 0,
    explanation:
      "“Vaghti daryâ ro didam” gives the moment of discovery. It doesn’t tell you where the bag was left.",
    together:
      "You invent a reason for missing the start of a match. Hossein invents an early goal and the final score. Interview each other and put the whole match day in order.",
  },
  {
    goal: "I can guide someone through a video call problem.",
    situation:
      "Arash wants to show you a painting. You can hear him, but only the ceiling is visible. Tell him what you see, suggest a fix and ask for a close-up if the picture freezes.",
    criteria: [
      "I described the sound and picture separately.",
      "I gave one clear instruction.",
      "I asked for a close-up photo.",
    ],
    listening: [168, 173, 176],
    question: "What solution is offered after the picture freezes?",
    answers: ["Call again", "Move the painting back", "Send a photo"],
    correct: 2,
    explanation:
      "“Tasvir” is the picture that froze. Listen for the switch to “aks beferestam”, an offer to send a still photo.",
    together:
      "Think of a subject for an imaginary painting. Hossein picks a camera fault and describes what he can see. Ask questions, suggest a fix and reveal what else should come into view.",
  },
  {
    goal: "I can explain a Nowruz dish and offer an alternative.",
    situation:
      "A guest at your spring lunch asks about the holiday and says they don’t eat fish. Explain when Nowruz begins, describe the rice and offer a dish they might enjoy.",
    criteria: [
      "I linked the words for the first day of spring.",
      "I described what comes with the rice.",
      "I offered a fish-free choice.",
    ],
    listening: [186, 187, 192],
    question: "What does the guest want left out?",
    answers: ["The fish", "The herbs", "The rice"],
    correct: 0,
    explanation:
      "“Bâ mâhi” introduces the fish. “Bedun-e mâhi” asks for the opposite. Listen for the word just before the ingredient.",
    together:
      "Choose two dishes to serve. Hossein thinks of a guest’s food preference. Describe your dishes, find out what the guest wants and agree on a plate or one change to the menu.",
  },
  {
    goal: "I can settle a meeting time and make a backup plan.",
    situation:
      "Your friend wants a six o’clock walk by the river. You’ll arrive later and rain is likely. Suggest a time, specify which bridge and give an indoor alternative.",
    criteria: [
      "I offered a later time.",
      "I identified the meeting spot.",
      "I said what we would do if it rained.",
    ],
    listening: [68, 207, 212],
    question: "Which part of the plan still needs an answer?",
    answers: [
      "Who will bring the game",
      "What to do if it rains",
      "When the second speaker will arrive",
    ],
    correct: 1,
    explanation:
      "“Shesh o nim” gives an arrival time. The last speaker opens another possibility with “age bârun begire”.",
    together:
      "Choose a time you can reach the bridge. Hossein imagines the weather and which nearby café is open. Trade details and agree on somewhere you can both wait if the weather changes.",
  },
  {
    goal: "I can check an address and direct a delivery politely.",
    situation:
      "A courier looking for unit twelve has rung your bell at unit ten. Clarify the number, correct the mistake gently and explain which way to go from the lift.",
    criteria: [
      "I checked which number the courier wanted.",
      "I politely gave my own unit number.",
      "I gave a direction using the lift as a landmark.",
    ],
    listening: [224, 105, 226],
    question: "Which address should the listener repeat back?",
    answers: [
      "Unit two on the twelfth floor",
      "Unit ten on the second floor",
      "Unit twelve on the second floor",
    ],
    correct: 2,
    explanation:
      "“Davâzdah” is twelve. The word “dovvom” follows “tabaghe-ye”, so second describes the floor.",
    together:
      "Choose whether the stairs or the lift is on the left. Hossein picks a unit number and floor. Ask where the parcel is going, direct him to the lift and have him confirm the route.",
  },
  {
    goal: "I can turn a keepsake into a memory of someone.",
    situation:
      "An old ticket falls out of a book. Tell its story to a friend. Describe where you used to go, who went with you and a sound from those visits that you can still hear.",
    criteria: [
      "I described a place from the past.",
      "I said who used to come with me.",
      "I included one sound I remember.",
    ],
    listening: [248, 249, 252],
    question: "Which detail is presented as a regular habit?",
    answers: [
      "Going with a brother every Friday",
      "Playing film music every night",
      "Visiting a bakery every morning",
    ],
    correct: 0,
    explanation:
      "“Har jom’e” means every Friday. The verb “miraftam” carries the idea of going there repeatedly in the past.",
    together:
      "You and Hossein each think of a familiar childhood place. Give one clue about a sound there and one about a person who went with you. Take turns asking questions until you can guess both places.",
  },
  {
    goal: "I can sort out a ticket mix-up without blaming anyone.",
    situation:
      "Two people are in the seats you expected. Explain what your tickets say, acknowledge you might have the wrong night and ask the usher for two seats together.",
    criteria: [
      "I gave a row or seat number.",
      "I allowed for a mistake on my side.",
      "I asked for adjacent seats.",
    ],
    listening: [266, 269, 270],
    question: "What does the clerk check before arranging the exchange?",
    answers: [
      "Whether the tickets are for tonight",
      "Whether the customers lost a coat",
      "Whether they want seats together",
    ],
    correct: 2,
    explanation:
      "“Fardâ shabe” explains the original problem. In the last question, “kenâr-e ham” means beside one another.",
    together:
      "Pick a preferred row and decide whether you would sit apart. Hossein invents two pairs of available seats. Ask about both, explain your preference and negotiate a swap.",
  },
  {
    goal: "I can welcome a guest and guide them through a poetry game.",
    situation:
      "A guest arrives early for Yalda with fruit. Welcome them, explain why everyone has gathered and give them an easy way to join the poetry game.",
    criteria: [
      "I invited the guest inside.",
      "I explained the occasion.",
      "I gave a starting rule or offered to play together.",
    ],
    listening: [294, 297, 298],
    question: "What is the guest worried about after hearing the rule?",
    answers: [
      "Opening the wrong book",
      "Forgetting a verse",
      "Starting with the first letter",
    ],
    correct: 1,
    explanation:
      "Listen for “beyti yâdam nayâd”. The guest wonders what happens if a verse doesn’t come to mind.",
    together:
      "Choose a Persian word and give Hossein only its last sound. He picks a Persian word starting with that sound and describes it in English. Guess his word, then reveal yours.",
  },
  {
    goal: "I can introduce teammates and organize a game test.",
    situation:
      "You’re showing your Persian game at chess club. Introduce the person who drew the characters, explain one move and ask the first player what was difficult.",
    criteria: [
      "I introduced someone and explained their role.",
      "I told the player how to make a move.",
      "I asked for specific feedback.",
    ],
    listening: [300, 301, 306],
    question: "Which detail about Sara is still unknown?",
    answers: [
      "Whether she writes code",
      "Where she is standing",
      "How the speaker knows her",
    ],
    correct: 0,
    explanation:
      "“Yeki az dustâme” identifies Sara as a friend. “Kod minevise” comes in a question, so her coding experience is still open.",
    together:
      "Choose a feature of your game to test. Hossein secretly picks one difficulty a new player might have. Explain the feature, ask about the test and agree who will change what before the next club night.",
  },
  {
    goal: "I can defend a tactical choice with evidence from the match.",
    situation:
      "The middle of the pitch is crowded. A friend wants to take Reza off. Suggest a change, back it up with a play you saw and respond to the concern that he’s tired.",
    criteria: [
      "I proposed a specific change.",
      "I described a play that supported my idea.",
      "I addressed the concern about Reza.",
    ],
    listening: [324, 325, 332],
    question: "What objection follows the idea of moving Reza to the right?",
    answers: [
      "The right side is crowded.",
      "The defender is faster.",
      "Reza looks tired.",
    ],
    correct: 2,
    explanation:
      "“Vali” introduces an objection. “Khaste be nazar miyâd” describes how Reza looks to the speaker.",
    together:
      "Choose which side of the pitch is open. Hossein invents one strength and one weakness for a player. Ask about the player, describe the space you spotted and agree where to play them.",
  },
  {
    goal: "I can compare fruit prices and explain when a bargain is worth it.",
    situation:
      "Pears cost four dollars a kilo or twelve for a four-kilo box. Some are bruised. Compare the unit prices, explain what you could do with the damaged fruit and decide how much to buy.",
    criteria: [
      "I worked out and said both prices per kilo.",
      "I suggested a use for the bruised fruit.",
      "I explained my final choice.",
    ],
    listening: [348, 351, 352],
    question: "What could make the deal worthwhile despite the damage?",
    answers: [
      "Getting half the money back",
      "Making jam with the fruit",
      "Buying a second box",
    ],
    correct: 1,
    explanation:
      "“Nesfeshun” means half of them, which tells you how much fruit is bruised. “Morabbâ” is the suggested use.",
    together:
      "Set a price per kilo and a price for a four-kilo box. Hossein decides how much fruit his household can use this week. Exchange the figures and work out which purchase wastes less money.",
  },
  {
    goal: "I can describe a recurring fault and talk someone through a fix.",
    situation:
      "A friend keeps muting your game on a tablet. Find out when it happens, explain how to restore the sound and suggest a change to the button layout.",
    criteria: [
      "I asked what triggers the problem.",
      "I gave an instruction for restoring sound.",
      "I proposed a design change and explained why.",
    ],
    listening: [361, 364, 365],
    question: "Exactly when does the audio cut out?",
    answers: [
      "When the video finishes",
      "Only on the old tablet",
      "As soon as the screen is touched",
    ],
    correct: 2,
    explanation:
      "“Hey” signals that the sound keeps cutting out. “Tâ be safhe dast mizanam” pinpoints the trigger.",
    together:
      "Imagine a screen with a speaker button in one corner. Hossein decides how he holds the tablet. Ask where his fingers rest, describe the current layout and agree on a safer place for the button.",
  },
  {
    goal: "I can set a scene, interrupt it with an event and reveal a surprise.",
    situation:
      "You were shopping for flowers when a familiar voice called your name. Describe the market, explain how you knew the person and save what they were selling for the final line.",
    criteria: [
      "I described an action already in progress.",
      "I linked the voice to an earlier memory.",
      "I saved the surprise for the end.",
    ],
    listening: [381, 384, 385],
    question: "What interrupts the shopping?",
    answers: [
      "Someone calls the shopper’s name.",
      "A musician stops playing.",
      "A neighbor drops a paper boat.",
    ],
    correct: 0,
    explanation:
      "“Dâshtam” sets up the ongoing action. Listen for “yeho” when someone suddenly calls out.",
    together:
      "You secretly pick a person from the past. Hossein picks something odd to sell at a flower stall. Tell the opening of a story, ask what was for sale and invent an ending that connects the two choices.",
  },
  {
    goal: "I can check a rumor and pass on only the details I can confirm.",
    situation:
      "A group chat says the library is shutting down. Ask where that came from. You learn that only the upstairs room is closed for repairs until Wednesday. Correct the rumor and suggest where to meet.",
    criteria: [
      "I asked who supplied the information.",
      "I clarified which room was affected and for how long.",
      "I suggested a place the group could use.",
    ],
    listening: [406, 409, 410],
    question: "Which message would accurately summarize the notice?",
    answers: [
      "The whole building is closed on Wednesday.",
      "Only the upstairs room is closed through Wednesday.",
      "Upstairs repairs start on Wednesday.",
    ],
    correct: 1,
    explanation:
      "“Tâ chahârshanbe” gives the end of the closure. “Faghat” limits it to the room upstairs.",
    together:
      "Choose a room and day for a game night. Hossein imagines which library room is closed and for how long. Compare the plan with his notice, then give the group a corrected meeting announcement.",
  },
  {
    goal: "I can pitch a game night and negotiate a trial with the owner.",
    situation:
      "The café owner has a free table but worries about noise. Explain your game in two steps, ask when it is quiet and offer a small trial with a time limit.",
    criteria: [
      "I explained what the first player and the others do.",
      "I asked about a quieter time.",
      "I proposed a group size and a time limit.",
    ],
    listening: [420, 421, 428],
    question: "What should the organizer address first?",
    answers: [
      "How much the game costs",
      "Which language the players use",
      "How loud the group might be",
    ],
    correct: 2,
    explanation:
      "“Negarân” flags the concern. “Sar o sedâ” means noise, the obstacle to hosting the game.",
    together:
      "Choose how many players you need and how long one round takes. Hossein sets the café’s seating limit and a quiet time slot. Exchange constraints and negotiate a trial that fits, or explain what has to change.",
  },
  {
    goal: "I can respond to an invitation without assuming what the host means.",
    situation:
      "A neighbor offers tea and then dinner. Check whether you’re interrupting, accept a few minutes of tea and decline dinner warmly. Offer to host next time.",
    criteria: [
      "I checked whether the visit was convenient.",
      "I accepted tea and politely declined dinner.",
      "I invited the host to visit me.",
    ],
    listening: [440, 443, 448],
    question: "How long has the guest actually agreed to stay?",
    answers: [
      "A few minutes",
      "Until dinner is served",
      "For the whole evening",
    ],
    correct: 0,
    explanation:
      "“Chand daghighe” sets a short visit. The host then offers dinner, but the guest hasn’t answered that invitation yet.",
    together:
      "Choose how long you can stay. Hossein privately chooses when he needs to leave. Let him invite you in, check what works for him and agree on a short visit or another day.",
  },
  {
    goal: "I can host an evening and work a guest’s idea into my story.",
    situation:
      "Welcome everyone by the fountain. A guest suggests talking about the sound of tea glasses. Weave that sound into your first café visit, add a twist and invite someone else to continue.",
    criteria: [
      "I welcomed the group and set the scene.",
      "I used the guest’s idea in a new version of the café story.",
      "I invited someone else to take the next turn.",
    ],
    listening: [464, 257, 466],
    question: "Why did the speaker choose the photo?",
    answers: [
      "It shows the evening’s venue.",
      "It brings back memories of a brother.",
      "It shows the family’s first café.",
    ],
    correct: 1,
    explanation:
      "“Mano yâd-e barâdaram mindâze” brings back a phrase from the old ticket story. This time a photo triggers the memory.",
    together:
      "You and Hossein each choose a sound or smell that brings back a memory. Ask Hossein for his clue, start a café story with it and introduce your own clue halfway through. Let him finish the story in English.",
  },
];
