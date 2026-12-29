export function nl2br(text: string): string {
	return text.replace(/\n/g, '<br>');
}

export type PluralForms = [singular: string, plural: string, few?: string, many?: string];

export function pluralize(count: number, locale: string, ...[singular, plural, few, many]: PluralForms): string {
	if (count === 1) return singular;

	return pluralForm(count, locale, plural, few, many).replace('{n}', String(count));
}

function pluralForm(count: number, locale: string, plural: string, few?: string, many?: string): string {
	const category = new Intl.PluralRules(locale).select(count);
	if (category === 'few' && few) return few;
	if (category === 'many' && many) return many;

	return plural;
}

export function truncate(text: string, maxLength: number): string {
	if (text.length <= maxLength) return text;
	return text.slice(0, maxLength).trimEnd() + '...';
}

const KILOBYTE = 1024;
const MEGABYTE = 1024 * KILOBYTE;

export function formatFileSize(bytes: number, locale: string): string {
	const inMegabytes = bytes >= MEGABYTE;
	const value = inMegabytes ? bytes / MEGABYTE : bytes / KILOBYTE;
	const unit = inMegabytes ? 'megabyte' : 'kilobyte';
	return new Intl.NumberFormat(locale, { style: 'unit', unit, maximumFractionDigits: 1 }).format(value);
}

export function getFileExtension(fileName: string): string {
	const dot = fileName.lastIndexOf('.');
	return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
}
