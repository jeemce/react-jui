import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import { render, cleanup } from '@testing-library/react';

// Mock jQuery
vi.mock('jquery', () => {
	const $ = vi.fn(() => ({
		accordion: vi.fn(),
		autocomplete: vi.fn(),
		button: vi.fn(),
		datepicker: vi.fn(),
		dialog: vi.fn(),
		progressbar: vi.fn(),
		slider: vi.fn(),
		spinner: vi.fn(),
		tabs: vi.fn(),
		tooltip: vi.fn(),
		data: vi.fn(() => null),
	}));
	$.fn = {};
	return { default: $ };
});

describe('JuiWidget', () => {
	beforeEach(() => {
		cleanup();
	});

	it('should export widget component', async () => {
		const { default: JuiWidget } = await import('../../widgets/JuiWidget.tsx');
		expect(JuiWidget).toBeDefined();
	});

	it('should render container element', async () => {
		const { default: JuiWidget } = await import('../../widgets/JuiWidget.tsx');
		const { container } = render(
			<JuiWidget widgetName="accordion" data-testid="widget">
				<div>Content</div>
			</JuiWidget>
		);
		expect(container.querySelector('[data-testid="widget"]')).toBeTruthy();
	});
});
