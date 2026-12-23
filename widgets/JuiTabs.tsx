import React, {
	forwardRef,
	useCallback,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
} from 'react';

import {
	ensureJQueryUI,
	initWidget,
	destroyWidget,
	callWidgetMethod,
} from '../plugins/jui.js';

/**
 * @typedef {Object} JuiTabsProps
 * @property {number|boolean} [active] - Index of the currently active tab
 * @property {boolean} [collapsible] - Allow all tabs to be collapsed
 * @property {boolean} [disabled] - Disabled state
 * @property {string} [event] - Event to trigger tab activation
 * @property {string} [heightStyle] - How to measure panel height
 * @property {Object|string|null} [hide] - Hide animation
 * @property {Object|string|null} [show] - Show animation
 * @property {Function} [onActivate] - Callback when tab is activated
 * @property {Function} [onBeforeActivate] - Callback before tab activation
 * @property {Function} [onBeforeLoad] - Callback before Ajax load
 * @property {Function} [onCreate] - Callback when tabs are created
 * @property {Function} [onLoad] - Callback after Ajax load
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiTabs - React wrapper for jQuery UI Tabs.
 *
 * @see https://api.jqueryui.com/tabs/
 * @type {React.ForwardRefExoticComponent<JuiTabsProps & React.RefAttributes<{}>>}
 */
const JuiTabs = forwardRef(function JuiTabs(props, ref) {
	const {
		active = 0,
		collapsible = false,
		disabled = false,
		event = 'click',
		heightStyle = 'content',
		hide = null,
		show = null,
		onActivate,
		onBeforeActivate,
		onBeforeLoad,
		onCreate,
		onLoad,
		className,
		id,
		children,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onActivateRef = useRef(onActivate);
	const onBeforeActivateRef = useRef(onBeforeActivate);
	const onBeforeLoadRef = useRef(onBeforeLoad);
	const onCreateRef = useRef(onCreate);
	const onLoadRef = useRef(onLoad);

	onActivateRef.current = onActivate;
	onBeforeActivateRef.current = onBeforeActivate;
	onBeforeLoadRef.current = onBeforeLoad;
	onCreateRef.current = onCreate;
	onLoadRef.current = onLoad;

	const options = useMemo(
		() => ({
			active,
			collapsible,
			disabled,
			event,
			heightStyle,
			hide,
			show,
			activate: (event, ui) => {
				onActivateRef.current?.(event, ui);
			},
			beforeActivate: (event, ui) => {
				onBeforeActivateRef.current?.(event, ui);
			},
			beforeLoad: (event, ui) => {
				onBeforeLoadRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
			load: (event, ui) => {
				onLoadRef.current?.(event, ui);
			},
		}),
		[active, collapsible, disabled, event, heightStyle, hide, show],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('tabs');
		if (!valid) {
			console.error('[react-jui] jQuery UI Tabs not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'tabs', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'tabs');
		instanceRef.current = null;
	}, []);

	useImperativeHandle(ref, () => ({
		get instance() {
			return instanceRef.current;
		},
		get element() {
			return containerRef.current;
		},
		destroy: unmountWidget,
		load: (index) => {
			return callWidgetMethod(containerRef.current, 'tabs', 'load', index);
		},
		refresh: () => {
			return callWidgetMethod(containerRef.current, 'tabs', 'refresh');
		},
		abort: () => {
			return callWidgetMethod(containerRef.current, 'tabs', 'abort');
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('tabs');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'tabs', 'option', 'disabled', disabled);
	}, [disabled]);

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('tabs');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'tabs', 'option', 'active', active);
	}, [active]);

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

JuiTabs.displayName = 'JuiTabs';

export default JuiTabs;
