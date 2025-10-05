export type BillVal = 'good' | 'bad';

export type BillCard = {
  id: string;
  type: BillVal;
  title: string;
  description: string;
  amendmentLine: string;
};

export const DECK: BillCard[] = [
  {
    id: 'eagle',
    type: 'bad',
    title: 'The Bald Eagle Buffet Act',
    description: 'Legalizes drumsticks made from endangered bald eagles — now with patriotic seasoning.',
    amendmentLine: 'Proceeds from eagle drumstick sales will go toward preserving eagle habitats — so it’s a circle of life thing.'
  },
  {
    id: 'manatee',
    type: 'bad',
    title: 'The Manatee Meat Initiative',
    description: 'Opens federal grants for manatee farming in Florida swamps. Includes a “Save the Swamp Sauce” add-on.',
    amendmentLine: 'All manatee meat will be ethically harvested from those who volunteer...'
  },
  {
    id: 'baby',
    type: 'bad',
    title: 'The Baby Tax Credit Reversal Act',
    description: 'Parents now owe $1,000 per year per child to cover "noise pollution and snack waste."',
    amendmentLine: 'I guess we’ll give parents their taxes back.'
  },
  {
    id: 'dolphin',
    type: 'bad',
    title: 'The Dolphin Surveillance Program',
    description: 'Equips dolphins with government-funded spy goggles to monitor beachgoers for “un-American activities.”',
    amendmentLine: 'Spying dolphins will double as lifeguards and offer sonar-powered mental health check-ins.'
  },
  {
    id: 'grandma',
    type: 'bad',
    title: 'The Grandma Taser Act',
    description: 'Allows the tasering of sassy grandmas at bingo.',
    amendmentLine: 'Each taser will also serve as a back massager and emergency life alert device. Safety and comfort!'
  },
  {
    id: 'air',
    type: 'bad',
    title: 'The Air Privatization Plan',
    description: 'Converts breathable air into a monthly subscription tier: $9.99 for “Basic Oxygen,” $49.99 for “Premium Lungs.”',
    amendmentLine: 'Billionaire corporations will pay for citizens via increased taxes.'
  },
  {
    id: 'napban',
    type: 'bad',
    title: 'The National Napping Ban',
    description: 'Criminalizes naps under 15 minutes. Includes prison bunks with blinking lights and megaphones. Mandatory 5 year sentence if convicted.',
    amendmentLine: 'Required mandatory 1 hr naps at work.'
  },
  {
    id: 'croc',
    type: 'bad',
    title: 'The Emotional Support Crocodile Act',
    description: 'Mandates all airplanes allow emotional support crocodiles — unrestrained — in the main cabin.',
    amendmentLine: 'Federal Trained crocodiles will provide anxiety support and bite unwanted passengers who talk too much.'
  },
  {
    id: 'rushmore',
    type: 'bad',
    title: 'The Mount Rushmore Project',
    description: 'Dynamite out the old heads to make room for Jeff Bezos and a giant QR code that links to Amazon.',
    amendmentLine: 'Every QR code scan donates a penny to public schools, and the Bezos head doubles as a weather balloon.'
  },
  {
    id: 'anthem',
    type: 'bad',
    title: 'The National Anthem Now Dubstep',
    description: 'Replaces the Star-Spangled Banner with a dubstep remix featuring bass drops and bald eagle screeches.',
    amendmentLine: 'Remove the dubstep just screeching eagles for 3 minutes as our national anthem.'
  },
  {
    id: 'puppy',
    type: 'good',
    title: 'Universal Puppy Therapy Act',
    description: 'Mandates 20 minutes of puppy cuddling per day for all citizens to reduce national stress.',
    amendmentLine: 'Puppies must be leased from the government at $50 per session.'
  },
  {
    id: 'cure',
    type: 'good',
    title: 'Cure-All Healthcare Bill',
    description: 'Fully funds the development of a pill that instantly cures all known diseases.',
    amendmentLine: 'Only available through a sweepstakes hosted by Big Pharma.'
  },
  {
    id: 'hunger',
    type: 'good',
    title: 'Global Hunger Eradication Act',
    description: 'Converts unused golf courses into sustainable farms to feed the world.',
    amendmentLine: 'Farms must grow exclusively gourmet kale sold to influencers.'
  },
  {
    id: 'ocean',
    type: 'good',
    title: 'Clean Oceans Forever Initiative',
    description: 'Deploys autonomous robots to clean every ocean and shoreline daily.',
    amendmentLine: 'Robots funded by a seafood tax that triples the price of sushi.'
  },
  {
    id: 'jetpack',
    type: 'good',
    title: 'Free Jetpacks for Teachers Bill',
    description: 'Gives every educator a solar-powered jetpack for faster, happier commutes.',
    amendmentLine: 'Jetpacks only work within school zones and require daily “re-certification” at the DMV.'
  },
  {
    id: 'napprog',
    type: 'good',
    title: 'National Nap Program',
    description: 'Guarantees everyone a paid 30-minute nap each workday.',
    amendmentLine: 'Naps must be taken standing up, supervised by a government monitor. At the end of the workday. It also deducts 30 minutes of pay to compensate the monitor. Which is an Amazon Robot.'
  },
  {
    id: 'pizza',
    type: 'good',
    title: 'World Peace Through Pizza Plan',
    description: 'Replaces military weapons with pizza deliveries to global conflict zones.',
    amendmentLine: 'Only pineapple pizza is allowed, and it\'s cold on arrival.'
  },
  {
    id: 'tree',
    type: 'good',
    title: 'Tree Planting Stimulus Act',
    description: 'Plants 10 billion trees and gives citizens a $10 reward per tree.',
    amendmentLine: 'Trees must be planted in volcano zones to “test their resilience.”'
  },
  {
    id: 'internet',
    type: 'good',
    title: 'Internet for Every Brain',
    description: 'Provides free, fast neural-linked WiFi to all humans.',
    amendmentLine: 'The default homepage is permanently set to congressional livestreams.'
  },
  {
    id: 'kindness',
    type: 'good',
    title: 'National Kindness Enforcement Force',
    description: 'Creates a task force that rewards kind acts with tax breaks.',
    amendmentLine: '“Kindness” is defined by a rotating committee of ex-reality TV contestants.'
  }
];
