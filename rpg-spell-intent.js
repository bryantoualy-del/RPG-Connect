export const spellIntentCapability = 'spell-intent-preview-v1';

export function normalizeSpellIntent(payload) {
  const validText = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
  const amount = value => Number.isInteger(value) && value >= 0 && value <= 10000;
  if (!payload || payload.version !== 1 || !validText(payload.combatId, 120) ||
      !validText(payload.spell, 80) || !Number.isInteger(payload.level) || payload.level < 0 ||
      payload.level > 9 || !validText(payload.notes, 480)) {
    throw Error('Déclaration de sort invalide');
  }
  const {version, combatId, spell, level, notes} = payload;
  if (payload.kind === 'save' && ['FOR','DEX','CON','INT','SAG','CHA'].includes(payload.ability) &&
      Number.isInteger(payload.dc) && payload.dc >= 1 && payload.dc <= 99 &&
      amount(payload.failure) && amount(payload.success) && validText(payload.damageType, 32)) {
    const {ability, dc, failure, success, damageType} = payload;
    return {version, combatId, spell, level, notes, kind:'save', ability, dc, failure, success, damageType};
  }
  if (payload.kind === 'pool' && amount(payload.amount) && validText(payload.duration, 80)) {
    return {version, combatId, spell, level, notes, kind:'pool', amount:payload.amount, duration:payload.duration};
  }
  throw Error('Résultat de sort invalide');
}
