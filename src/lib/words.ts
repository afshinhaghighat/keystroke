/** Frequently used English words, lowercase, for speed tests and drills. */
export const COMMON_WORDS: string[] = `
the of and to in is you that it he was for on are as with his they at be
this have from or one had by word but not what all were we when your can
said there use an each which she do how their if will up other about out
many then them these so some her would make like him into time has look two
more write go see number no way could people my than first water been call
who oil its now find long down day did get come made may part over new
sound take only little work know place year live me back give most very
after thing our just name good sentence man think say great where help
through much before line right too mean old any same tell boy follow came
want show also around form three small set put end does another well large
must big even such because turn here why ask went men read need land
different home us move try kind hand picture again change off play spell
air away animal house point page letter mother answer found study still
learn should world high every near add food between own below country plant
last school father keep tree never start city earth eye light thought head
under story saw left few while along might close something seem next hard
open example begin life always those both paper together got group often
run important until children side feet car mile night walk white sea began
grow took river four carry state once book hear stop without second later
miss idea enough eat face watch far real almost let above girl sometimes
mountain cut young talk soon list song being leave family it's body music
color stand sun question fish area mark dog horse birds problem complete
room knew since ever piece told usually friends easy heard order red door
sure become top ship across today during short better best however low
hours black products happened whole measure remember early waves reached
listen wind rock space covered fast several hold himself toward five step
morning passed vowel true hundred against pattern table north slowly money
map farm pulled draw voice seen cold cried plan notice south sing war
ground fall king town unit figure certain field travel wood fire upon
`
  .trim()
  .split(/\s+/);

/**
 * Extra real words built mostly from home-row and early-lesson letters,
 * so beginner lessons can use real words instead of letter soup.
 */
export const DRILL_WORDS: string[] = `
a as ask asks add adds all fall falls dad dads lad lads sad salad salads
alas flask flasks lass jab fad fads gal gals glad flag flags hall halls had
has half hash shall shad dash gash lash slash sash skald kale lake lakes
fade jade gale sale safe shade shake shelf held head heads deal deals seal
sea she he led sled fled feel feels heel heels seed seek keel jest left
self desk desks less dress fresh shed shell egg eggs leg legs gel sell
tell yell yes yet they the that this then them these tree trees street
dirt fire fight right sight light tight high hire tire stir their this
rest test tests set sets get gets jet jets let lets fit kit hit sit lit
pit wit quit quite tower water write wrote word work world worse power
paper pepper proper report porter quote quiet poet upper puppy pretty
your youth yours you rope ripe pour pure ruler truly ready rotor
`
  .trim()
  .split(/\s+/);

export function shuffle<T>(items: T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** A random run of common words for a speed test. */
export function randomWords(count: number, opts: { punctuation?: boolean; numbers?: boolean } = {}): string {
  const out: string[] = [];
  let capitalizeNext = opts.punctuation;
  for (let i = 0; i < count; i++) {
    let word = pick(COMMON_WORDS);
    if (opts.numbers && Math.random() < 0.12) {
      word = String(Math.floor(Math.random() * 1000));
    }
    if (capitalizeNext) {
      word = word[0].toUpperCase() + word.slice(1);
      capitalizeNext = false;
    }
    if (opts.punctuation && i < count - 1) {
      const roll = Math.random();
      if (roll < 0.08) {
        word += ".";
        capitalizeNext = true;
      } else if (roll < 0.14) {
        word += ",";
      } else if (roll < 0.16) {
        word += "?";
        capitalizeNext = true;
      }
    }
    out.push(word);
  }
  if (opts.punctuation) out[out.length - 1] += ".";
  return out.join(" ");
}
