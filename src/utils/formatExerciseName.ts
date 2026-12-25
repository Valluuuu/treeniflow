interface AbbreviationRule {
  pattern: RegExp;
  replacement: string;
}

function wordPattern(phrase: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])${phrase}(?![\\p{L}\\p{N}])`, 'giu');
}

const PASS_1_RULES: AbbreviationRule[] = [
  {
    pattern: wordPattern('(?:käsipainoilla|käsipainolla|käsipainot|käsipaino)'),
    replacement: 'KP',
  },
  {
    pattern: wordPattern('(?:levytangolla|tangolla)'),
    replacement: 'tanko',
  },
  {
    pattern: wordPattern('(?:kahvakuulalla|kahvakuula)'),
    replacement: 'KK',
  },
  {
    pattern: wordPattern('(?:smith-laitteessa|smithissä)'),
    replacement: 'Smith',
  },
  {
    pattern: wordPattern('taljassa'),
    replacement: 'talja',
  },
  {
    pattern: wordPattern('(?:laitteessa|koneessa)'),
    replacement: 'laite',
  },
  {
    pattern: wordPattern('kuminauhalla'),
    replacement: 'kumin.',
  },
  {
    pattern: wordPattern('kehonpainolla'),
    replacement: 'oma paino',
  },
];

const PASS_2_RULES: AbbreviationRule[] = [
  {
    pattern: wordPattern('yhden\\s+käden'),
    replacement: '1k',
  },
  {
    pattern: wordPattern('yhden\\s+jalan'),
    replacement: '1j',
  },
  {
    pattern: wordPattern('vinopenkkipunnerrus'),
    replacement: 'vinopenkki',
  },
  {
    pattern: wordPattern('penkkipunnerrus'),
    replacement: 'penkki',
  },
  {
    pattern: wordPattern('pystypunnerrus'),
    replacement: 'pystyp.',
  },
  {
    pattern: wordPattern('maastaveto'),
    replacement: 'mave',
  },
  {
    pattern: wordPattern('suorin\\s+jaloin'),
    replacement: 'SJ',
  },
  {
    pattern: wordPattern('romanialainen'),
    replacement: 'rom.',
  },
  {
    pattern: wordPattern('hauiskääntö'),
    replacement: 'hauis',
  },
  {
    pattern: wordPattern('ojentajapunnerrus'),
    replacement: 'ojentaja',
  },
  {
    pattern: wordPattern('(?:vipunostot|vipunosto)'),
    replacement: 'viparit',
  },
  {
    pattern: wordPattern('jalkaprässi'),
    replacement: 'prässi',
  },
  {
    pattern: wordPattern('istuen'),
    replacement: 'ist.',
  },
  {
    pattern: wordPattern('seisten'),
    replacement: 'seis.',
  },
  {
    pattern: wordPattern('maaten'),
    replacement: 'maat.',
  },
];

function cleanFormatting(text: string): string {
  const cleaned = text
    .replace(/\(\s*\)/g, '')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Formats an exercise name for compact single-line display using progressive
 * Finnish gym abbreviations, leaving stored data untouched.
 */
export function formatShortExerciseName(name: string, maxLength = 22): string {
  const trimmed = name.trim().replace(/\s{2,}/g, ' ');
  if (trimmed.length <= maxLength) {
    return trimmed;
  }

  let current = trimmed;

  for (const rule of PASS_1_RULES) {
    const next = cleanFormatting(current.replace(rule.pattern, rule.replacement));
    if (next) {
      current = next;
    }
    if (current.length <= maxLength) {
      return current;
    }
  }

  for (const rule of PASS_2_RULES) {
    const next = cleanFormatting(current.replace(rule.pattern, rule.replacement));
    if (next) {
      current = next;
    }
    if (current.length <= maxLength) {
      return current;
    }
  }

  return cleanFormatting(current);
}
