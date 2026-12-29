import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/svelte';
import { setRecipeLibrary, type RecipeLibrary } from '$lib/state/RecipeLibrary.svelte';
import type { Ingredient } from '$lib/types/library_recipe';
import RecipeDetail from '$lib/components/libraries/recipes/RecipeDetail.svelte';
import { renderWithContext } from './helpers/context';
import StoreHarness from './helpers/StoreHarness.svelte';
import { recipe } from '../unit/helpers/factories';

function renderRecipe(ingredients: Ingredient[]): void {
	renderWithContext(StoreHarness, {
		component: RecipeDetail,
		provide: setRecipeLibrary,
		onReady: (library: RecipeLibrary) => {
			library.activeEntry = recipe({ ingredients });
		}
	});
}

function quantityBefore(name: string): string | null | undefined {
	return screen.getByText(name).previousElementSibling?.textContent;
}

describe('Recipe ingredients', () => {
	it('keeps the quantity column for an ingredient without amount or unit', () => {
		renderRecipe([
			{ name: 'Flour', amount: 200, unit: 'g' },
			{ name: 'Eggs', amount: 2, unit: null },
			{ name: 'Salt', amount: null, unit: null },
			{ name: 'Pepper', amount: null, unit: 'pinch' }
		]);

		expect(quantityBefore('Flour')).toBe('200 g');
		expect(quantityBefore('Eggs')).toBe('2');
		expect(quantityBefore('Salt')).toBe('');
		expect(quantityBefore('Pepper')).toBe('pinch');
	});
});
