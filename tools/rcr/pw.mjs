// node tools/rcr/pw.mjs CODE                         -> what the game makes of it
// node tools/rcr/pw.mjs '{"punch":63,"money":500}' [key] -> a password for that state (fields as in START; money in
//                                                         dollars or as the three BCD bytes)
import { decode, encode, lines, dollars, item, SKILLS, FLAGS } from './password.mjs';
const a = process.argv[2] || '';
if (a.startsWith('{')) console.log(lines(encode(JSON.parse(a), +process.argv[3] || 0)));
else {
  const d = decode(a);
  if (d.state) Object.assign(d.state, { money: '$' + dollars(d.state.money).toFixed(2), items: d.state.items.map(item),
    skills: SKILLS.filter((n, i) => d.state.skills >> i & 1), flags: FLAGS.filter((n, i) => n && d.state.flags >> i & 1) });
  console.log(JSON.stringify(d, null, 1));
}
