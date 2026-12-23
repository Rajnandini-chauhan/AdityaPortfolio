// Every video on the site is listed here. Change the text freely.
// file: a video in videos/full and videos/loop, with a cover in posters.
// yt: a YouTube id, used while the original file is not in the folder.
const WORKS = [
  {
    id: 'bumble', group: 'long', shape: 'wide', file: 'bumble', length: '1:12',
    title: 'How Bumble started',
    text: 'A founder story told in 72 seconds with cut-out photos, maps, headlines and moving type.',
    role: 'Motion design and edit'
  },
  {
    id: 'wifi', group: 'short', shape: 'tall', yt: '5pU5vzP5geE', length: '0:50',
    title: 'Wi-Fi that reaches 1 km',
    text: 'A floor plan, a router and one narrow beam show how a home signal can travel a kilometre.',
    role: 'Motion design and edit'
  },
  {
    id: 'moon', group: 'short', shape: 'tall', yt: 'JDTSk9E02Zg', cover: 'maxresdefault', length: '0:51',
    title: 'Was the Moon landing fake?',
    text: 'A laser goes to the Moon and comes back in 2.5 seconds, and that is the proof.',
    role: 'Motion design and edit'
  },
  {
    id: 'causal', group: 'short', shape: 'tall', file: 'causal', length: '0:16',
    title: 'Map it all out',
    text: 'A product promo for Causal, an app where ideas live on one endless canvas.',
    role: 'Motion design, recreation',
    credit: 'Recreation. Original by @mayasarchive.zip × @causal.so.'
  },
  {
    id: 'casio', group: 'short', shape: 'tall', yt: 'Tp127VnG8Vs', length: '0:48',
    title: 'The Casio F-91W',
    text: 'Why a cheap watch became notorious, with a look at the circuit inside it.',
    role: 'Motion design and edit'
  },
  {
    id: 'talkinghead', group: 'product', shape: 'wide', file: 'talkinghead', length: '0:15',
    title: 'Believe me, nobody told you',
    text: 'Type behind the speaker, falling money and a phone screen that counts up as he talks.',
    role: 'Edit and motion design',
    credit: 'Original footage by the creator.'
  },
  {
    id: 'gemini', group: 'product', shape: 'wide', yt: 'C6stcNq9ubo', length: '0:12',
    title: 'One prompt in Gemini',
    text: 'From the plus button to seven finished images, in one move.',
    role: 'UI animation, concept',
    credit: 'Concept piece, not made for Google.'
  },
  {
    id: 'language', group: 'product', shape: 'wide', file: 'language', length: '0:07',
    title: 'Long before we had language',
    text: 'Letters scatter into ancient scripts, then into a wall of carved stone.',
    role: 'Type study after @thisatharv',
    credit: 'Study after a film by @thisatharv.'
  }
];

// The showreel on the first screen. Times match tools/make_reel.sh.
const REEL = [
  { id: 'bumble', from: 0, to: 5, color: '#e7c19e' },
  { id: 'causal', from: 5, to: 8.4, color: '#e5bcc9' },
  { id: 'talkinghead', from: 8.4, to: 12.9, color: '#a9cbc7' },
  { id: 'language', from: 12.9, to: 17.4, color: '#b9b9dc' }
];
