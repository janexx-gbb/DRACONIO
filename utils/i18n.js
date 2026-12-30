const STRINGS = {
  tl: {
    no_bg: 'Wala ka pang Profile BG. Bumili sa `.shop` (Page 4), magkaroon ng perk, o mag-upload ng BG.',
    bg_modal_title: 'Custom Profile BG (Gallery URL)',
    bg_modal_label: 'I-paste ang direct image link (.png / .jpg / .webp)',
    bg_saved: 'Na-save na ang custom background mo!',
    bg_invalid: 'Invalid image URL. Mag-upload ng image sa chat o maglagay ng `https://` link.',
    lang_set: 'Napalitan na ang wika sa **Tagalog**.',
    hunted: 'Na-hunt',
    rarity: 'Rarity',
    mutation: 'Mutation',
  },
  en: {
    no_bg: 'You do not have a Profile BG yet. Buy one in `.shop` (Page 4), get a perk, or upload a BG.',
    bg_modal_title: 'Custom Profile BG (Gallery URL)',
    bg_modal_label: 'Paste a direct image link (.png / .jpg / .webp)',
    bg_saved: 'Your custom background has been saved!',
    bg_invalid: 'Invalid image URL. Upload an image in chat or enter an `https://` link.',
    lang_set: 'Language switched to **English**.',
    hunted: 'Hunted',
    rarity: 'Rarity',
    mutation: 'Mutation',
  },
};

function t(lang, key) {
  const dict = STRINGS[lang] || STRINGS.en;
  return dict[key] || STRINGS.en[key] || key;
}

module.exports = { t };
