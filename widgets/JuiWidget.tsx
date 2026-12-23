import React, {
	forwardRef,
	useCallback,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
} from 'react';

import {
	cloneValue,
	mergeObject,
	ensureJQueryUI,
	initWidget,
	destroyWidget,
	getWidgetInstance,
	callWidgetMethod,
} from '../plugins/jui.js';

/**
 * @typedef {Object} JuiWidgetPayload
 * @property {HTMLElement} element
 * @property {Object|null} instance
 * @property {string} widgetName
 * @property {Object} options
 */

/**
 * @typedef {Object} JuiWidgetProps
 * @property {string} widgetName - jQuery UI widget name (e.g., 'accordion', 'datepicker')
 * @property {Object} [options] - Widget configuration options
 * @property {boolean} [disabled] - Disabled state
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 * @property {Function} [onReady] - Callback when widget is initialized
 * @property {Function} [onDestroy] - Callback when widget is destroyed
 * @property {Function} [onChange] - Callback when value changes
 */

/**
 * JuiWidget - Generic React wrapper for jQuery UI widgets.
 *
 * Renders a container element that gets enhanced with a jQuery UI widget on mount.
 * Configuration is driven by JSON/JS objects with sensible defaults.
 *
 * @type {React.ForwardRefExoticComponent<JuiWidgetProps & React.RefAttributes<JuiWidgetHandle>>}
 */
const JuiWidget = forwardRef(function JuiWidget(props, ref) {
	const {
		widgetName,
		options = {},
		disabled,
		className,
		id,
		children,
		onReady,
		onDestroy,
		onChange,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	// Callback refs — hold the latest versions so event handlers never
	// read stale closures.
	const onReadyRef = useRef(onReady);
	const onDestroyRef = useRef(onDestroy);
	const onChangeRef = useRef(onChange);
	const restPropsRef = useRef(restProps);
	const optionsRef = useRef(options);

	// Keep refs in sync on every render.
	onReadyRef.current = onReady;
	onDestroyRef.current = onDestroy;
	onChangeRef.current = onChange;
	restPropsRef.current = restProps;
	optionsRef.current = options;

	const isDisabled = useMemo(() => {
		return disabled === true;
	}, [disabled]);

	// ── Payload builder ──────────────────────────────────────────────────
	const createPayload = useCallback(
		(event = null) => {
			return {
				element: containerRef.current,
				instance: instanceRef.current,
				widgetName,
				options: cloneValue(optionsRef.current),
				event,
			};
		},
		[widgetName],
	);

	// ── Widget lifecycle ─────────────────────────────────────────────────
	const mountWidget = useCallback(() => {
		if (!containerRef.current || !widgetName) return;

		const { valid } = ensureJQueryUI(widgetName);
		if (!valid) {
			console.error(
				`[react-jui] jQuery or widget "${widgetName}" not found. Make sure jQuery UI is loaded.`,
			);
			return;
		}

		// Destroy existing instance if any
		if (instanceRef.current) {
			unmountWidget();
		}

		// Initialize widget
		const instance = initWidget(containerRef.current, widgetName, optionsRef.current);
		instanceRef.current = instance;

		// Emit ready event
		onReadyRef.current?.(createPayload());
	}, [widgetName, createPayload]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current || !widgetName) return;

		destroyWidget(containerRef.current, widgetName);
		instanceRef.current = null;

		onDestroyRef.current?.({
			element: containerRef.current,
			widgetName,
		});
	}, [widgetName]);

	const rebuildWidget = useCallback(() => {
		if (!instanceRef.current) return;
		unmountWidget();
		mountWidget();
	}, [unmountWidget, mountWidget]);

	// ── Imperative handle ────────────────────────────────────────────────
	useImperativeHandle(ref, () => ({
		get instance() {
			return instanceRef.current;
		},
		get element() {
			return containerRef.current;
		},
		get widgetName() {
			return widgetName;
		},
		destroy: unmountWidget,
		rebuild: rebuildWidget,
		method: (methodName, ...args) => {
			return callWidgetMethod(containerRef.current, widgetName, methodName, ...args);
		},
		setOption: (key, value) => {
			return callWidgetMethod(containerRef.current, widgetName, 'option', key, value);
		},
		getOption: (key) => {
			return callWidgetMethod(containerRef.current, widgetName, 'option', key);
		},
	}));

	// ── Effects ──────────────────────────────────────────────────────────

	// Initial mount
	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	// Rebuild when widgetName changes
	useEffect(() => {
		rebuildWidget();
	}, [widgetName]); // eslint-disable-line react-hooks/exhaustive-deps

	// Sync disabled state
	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { $, valid } = ensureJQueryUI(widgetName);
		if (!valid) return;

		const $element = $(containerRef.current);
		$element[widgetName]('option', 'disabled', isDisabled);
	}, [isDisabled, widgetName]);

	// Sync options changes
	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI(widgetName);
		if (!valid) return;

		// Update individual options
		for (const [key, value] of Object.entries(options)) {
			if (typeof value === 'function') continue;
			callWidgetMethod(containerRef.current, widgetName, 'option', key, value);
		}
	}, [options, widgetName]);

	return (
		<div
			ref={containerRef}
			className={className}
			id={id}
			{...restProps}
		>
			{children}
		</div>
	);
});

JuiWidget.displayName = 'JuiWidget';

export default JuiWidget;

export {
	cloneValue,
	mergeObject,
	ensureJQueryUI,
	initWidget,
	destroyWidget,
	getWidgetInstance,
	callWidgetMethod,
};
