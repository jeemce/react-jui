import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import { render, cleanup } from '@testing-library/react';

// Mock jQuery
vi.mock('jquery', () => {
	const $ = vi.fn(() => ({
		accordion: vi.fn(),
		data: vi.fn(() => null),
	}));
	$.fn = {};
	return { default: $ };
});

describe('JuiAccordion', () => {
	beforeEach(() => {
		cleanup();
	});

	it('should export accordion component', async () => {
		const { default: JuiAccordion } = await import('../../widgets/jui_accordion.tsx');
		expect(JuiAccordion).toBeDefined();
	});

	it('should render accordion container', async () => {
		const { default: JuiAccordion } = await import('../../widgets/jui_accordion.tsx');
		const { container } = render(
			<JuiAccordion data-testid="accordion">
				<h3>Header</h3>
				<div>Panel</div>
			</JuiAccordion>
		);
		expect(container.querySelector('[data-testid="accordion"]')).toBeTruthy();
	});
});
