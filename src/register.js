// Keys are one-based lesson numbers, matching the printed volume.
const caution = {
  3: "Fine if you’re racing a friend to a table. To a host, “let’s grab it” can sound pushy.",
  10: "You’re joking about the dent in your wallet. A shopkeeper might hear a complaint about the price.",
  11: "You can laugh about getting stranded with a friend. Ask the driver where the bus goes.",
  14: "Ghorbunet sounds affectionate. Keep it for someone you know well, especially when asking for a lift.",
  19: "Pâsho means “get up.” It takes a familiar voice to make that sound like an invitation.",
  20: "A smile makes this teasing. Over text it can read like a warning about being late.",
  22: "Khafan is enthusiastic and very informal. Compliment the singing directly when meeting the family.",
  26: "The well joke can sound like you’re mocking their voice. Blame the connection instead.",
  32: "Ey bâbâ lets your frustration show. Ask the staff about the delay without the sigh.",
  34: "Pâsho sounds like an order if the person doesn’t already know you.",
  42: "The ceiling joke is fun with a sibling. Give a guest a gentle camera tip.",
  45: "A quick command works between friends making something together. Ask permission before requesting a photo.",
  50: "Asking where your New Year’s money is takes a family tradition of joking about it. Never put a new host on the spot.",
  53: "With someone you just met, ask if they could send the location. Don’t demand it.",
  56: "Dâdâsh is like calling a stranger “bro.” Let the other person set that tone.",
  58: "Rafigh can sound sarcastic when you’re correcting a stranger. Use the polite version at the door.",
  60: "Avoid telling a courier to hand over a neighbour’s parcel. Offer to call the neighbour first.",
  63: "You’re admitting to sneaking off. Save that story for people who’ll laugh with you.",
  66: "You could be accusing someone of taking your seat. Check the number together first.",
  68: "Radifesh koni can sound like asking for a favour under the table. Ask directly about two seats together.",
  70: "Double enthusiasm. Warm with a friend, a bit much with someone helping you at work.",
  75: "Taghallob literally means cheating. It’s a joke among friends playing a game.",
  77: "Calling someone a gaming obsessive is affectionate only if they’d happily call themselves one.",
  79: "Ru mokh means something gets on your nerves. Invite feedback this way only with a teammate who knows you.",
  84: "Calling a player worn out can come across as condescending, especially within earshot.",
  86: "A last-price question assumes bargaining has started. At a regular shop, just ask the price.",
  88: "Calling the fruit crushed to bits can sound insulting. Point to the bruised ones and ask to swap them.",
  99: "Use the coin-dropping joke about yourself. Said about someone else, it can imply they’re slow.",
  100: "A big promise for a friend who likes a good story. With a new listener, ask if they want to hear the ending.",
  105: "Check that it’s all right to share the picture before asking someone to post it.",
  107: "Teasing a friend about spoilers is fine. With a new group, ask gently.",
  108: "The empty-room joke can sound like a dig at how unpopular a place is.",
  111: "At a first visit, telling the host you’ll have a quick tea and leave can sound impatient.",
  115: "The joke is that you’ll descend on them. Check that the invitation is real and the day suits them.",
  116: "That cheerful “look who it is” can also mean “you never visit.” Use it only if you already tease each other.",
  119: "This is tender. A polite ending alone won’t make it less intimate. For a new acquaintance, say you’re happy to see them again.",
};
const easy = new Set([
  8, 9, 13, 16, 17, 28, 30, 31, 33, 35, 39, 40, 41, 46, 47, 48, 49, 54, 57, 61,
  64, 65, 69, 71, 73, 81, 87, 89, 91, 92, 94, 96, 97, 98, 104, 109, 112, 118,
]);
export function register(lesson) {
  const number = lesson + 1;
  if (caution[number])
    return {
      label: "Close friends only",
      advice: caution[number],
      careful: true,
    };
  if (easy.has(number))
    return {
      label: "Everyday",
      advice:
        "Natural in relaxed conversation. Use the polite version if you’re addressing a guest or someone you’ve just met.",
      careful: false,
    };
  return {
    label: "With friends",
    advice:
      "Good with a friend who’s already informal with you. Try the polite line at a first meeting.",
    careful: false,
  };
}
export const suggestion = (e) =>
  register(e.lesson).careful ? e.polite : e.casual;
