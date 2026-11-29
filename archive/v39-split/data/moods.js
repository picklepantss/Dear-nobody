'use strict';
// moods for spoken and narrated lines. a line not listed here gets its speaker's default mood,
// or one guessed from its punctuation (? ! ...). used by js/expression.js.
// moods: deadpan snark sad hollow worried bright excited smug mad surprised nosy warm soft
const DEF_MOOD = { vi: 'deadpan', jess: 'bright', leo: 'excited', brad: 'smug', kow: 'nosy', mom: 'warm' };
const LINE_MOOD = {
  "dear nobody.": 'deadpan', "i'm vi. short for violet. nobody calls me violet. not twice.": 'snark',
  "this is my street. welcome to my life.": 'deadpan', "tuesday. walking to school. alone. as usual.": 'sad',
  "the sky was the color of a wet sock. it needed something.": 'snark',
  "and there's jess. waiting at the corner. like always.": 'soft',
  "her phone buzzed. she didn't look. jess always looks.": 'worried',
  "mrs. kowalski is watching from her window again. that woman needs curtains.": 'snark',
  "a puddle. and here comes leo. leo never looks where he's going.": 'deadpan',
  "i could build him a bridge. or... let it happen.": 'snark',
  "jess. you good? you're like... quiet.": 'worried', "i'm always quiet.": 'hollow',
  "jess is never quiet.": 'worried', 'brad. at the bus stop. the guy who calls me "morticia." every. single. day.': 'mad',
  "jess is being weird. jess is always weird. this is a different weird.": 'worried',
  "i built a bridge. leo didn't even notice. typical.": 'deadpan',
  "leo found the puddle. the puddle found all of us.": 'mad',
  "jess took one of my headphones. she didn't ask. she never has to.": 'soft',
  "school.": 'sad', "go ahead. i'll catch up.": 'hollow', "...okay.": 'sad',
  "jess said she'd catch up. jess never catches up. she's always already there.": 'sad',
  "mrs. kowalski got curtains. you're welcome, mrs. kowalski.": 'snark',
  "you look like a sad lamp.": 'bright', "thank you.": 'deadpan', "this is going in the yearbook.": 'bright',
  "okay. school. tragically.": 'hollow'
};

// who says what, and how everyone else takes it
const LISTEN = {
  brad: { vi: 'mad', jess: 'worried', leo: 'surprised' },
  leo: { vi: 'deadpan', jess: 'bright' },
  jess: { vi: 'soft', leo: 'excited' },
  vi: { jess: 'bright', leo: 'excited', brad: 'smug' },
  mom: { vi: 'deadpan' }, kow: { vi: 'snark', jess: 'worried' }
};
