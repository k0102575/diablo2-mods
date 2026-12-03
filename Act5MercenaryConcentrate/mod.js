// Use the shared D2RMM table so changes from earlier mods are preserved.
const path = ['global', 'excel', 'hireling.txt'].join(String.fromCharCode(92));
const table = D2RMM.readTsv(path, { removeCarriageReturns: true });
const slots = [1, 2, 3, 4, 5, 6];
const fields = ['Skill', 'Mode', 'Chance', 'ChancePerLvl', 'Level', 'LvlPerLvl'];
const required = ['Act', 'Class', 'Level', ...slots.flatMap(slot => fields.map(field => field + slot))];

if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) ||
    required.some(column => !table.headers.includes(column))) {
  throw new Error('Act V Mercenary: unsupported hireling.txt schema.');
}

// Set the row's starting skill level so each level band reaches the same
// Iron Skin level at mercenary level 90 under the hireling growth formula.
const targetMercLevel = 90;
const targetIronSkinLevel = 7;
const ironSkinGrowth = 2;
let changed = false;

const rows = table.rows.map(row => {
  if (String(row.Act) !== '5' || String(row.Class) !== '561') return row;
  const bashSlots = slots.filter(slot => row['Skill' + slot] === 'Bash');
  if (bashSlots.length === 0) return row;

  const crySlots = slots.filter(slot => row['Skill' + slot] === 'Battle Cry');
  const hasReplacement = slots.some(slot => ['Concentrate', 'Iron Skin'].includes(row['Skill' + slot]));
  const lastOccupied = slots.findLast(slot => row['Skill' + slot]);
  const skinSlot = crySlots[0] ?? lastOccupied + 1;
  const baseLevel = Number(row.Level);
  if (bashSlots.length !== 1 || crySlots.length > 1 || hasReplacement || !slots.includes(skinSlot) ||
      !Number.isInteger(baseLevel) || baseLevel < 1) {
    throw new Error('Act V Mercenary: conflicting skills or invalid level in hireling row ' + row.Id + '.');
  }

  const growthToTarget = Math.floor(Math.max(0, targetMercLevel - baseLevel) * ironSkinGrowth / 32);
  const result = { ...row, ['Skill' + bashSlots[0]]: 'Concentrate' };
  const passive = {
    Skill: 'Iron Skin',
    Mode: '5', // Matches the existing Frenzy mercenary's passive slot.
    Chance: '0',
    ChancePerLvl: '0',
    Level: String(Math.max(1, targetIronSkinLevel - growthToTarget)),
    LvlPerLvl: String(ironSkinGrowth),
  };
  for (const field of fields) result[field + skinSlot] = passive[field];
  changed = true;
  return result;
});

if (changed) D2RMM.writeTsv(path, { ...table, rows });
