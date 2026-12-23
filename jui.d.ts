import type { ReactNode } from 'react';

export interface JuiWidgetProps {
	widgetName: string;
	options?: Record<string, unknown>;
	disabled?: boolean;
	className?: string;
	id?: string;
	children?: ReactNode;
	onReady?: (payload: { element: HTMLElement | null; instance: unknown | null; widgetName: string; options: Record<string, unknown>; event: Event | null }) => void;
	onDestroy?: (payload: { element: HTMLElement | null; widgetName: string }) => void;
	onChange?: (value: unknown) => void;
	[attr: string]: unknown;
}

export interface JuiWidgetHandle {
	get instance(): unknown | null;
	get element(): HTMLElement | null;
	get widgetName(): string;
	destroy(): void;
	rebuild(): void;
	method(methodName: string, ...args: unknown[]): unknown;
	setOption(key: string, value: unknown): unknown;
	getOption(key: string): unknown;
}

export const JuiWidget: React.ForwardRefExoticComponent<JuiWidgetProps & React.RefAttributes<JuiWidgetHandle>>;

export function cloneValue<T>(value: T): T;
export function mergeObject(baseValue: unknown, overrideValue: unknown): unknown;
export function ensureJQueryUI(widgetName: string): { $: unknown; valid: boolean };
export function initWidget(element: HTMLElement, widgetName: string, options: Record<string, unknown>): unknown;
export function destroyWidget(element: HTMLElement, widgetName: string): void;
export function getWidgetInstance(): unknown;
export function callWidgetMethod(element: HTMLElement, widgetName: string, methodName: string, ...args: unknown[]): unknown;

declare const _default: React.ForwardRefExoticComponent<JuiWidgetProps & React.RefAttributes<JuiWidgetHandle>>;
export default _default;
