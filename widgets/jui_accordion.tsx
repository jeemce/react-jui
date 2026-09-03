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
	ensureJQueryUI,
	initWidget,
	destroyWidget,
	callWidgetMethod,
} from '../plugins/jui.js';

import defaultConfig from '../plugins/accordion_default.json';

/**
 * @typedef {Object} JuiAccordionProps
 * @property {number|boolean} [active] - Index of the currently active panel
 * @property {boolean|number|string|Object} [animate] - Animation settings
 * @property {boolean} [collapsible] - Allow all panels to be collapsed
 * @property {boolean} [disabled] - Disabled state
 * @property {string} [event] - Event to trigger accordion
 * @property {string} [header] - Selector for headers
 * @property {string} [heightStyle] - How to measure panel height
 * @property {Object} [icons] - Icons for headers
 * @property {Function} [onActivate] - Callback when panel is activated
 * @property {Function} [onBeforeActivate] - Callback before panel activation
 * @property {Function} [onCreate] - Callback when accordion is created
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiAccordion - React wrapper for jQuery UI Accordion.
 *
 * @see https://api.jqueryui.com/accordion/
 * @type {React.ForwardRefExoticComponent<JuiAccordionProps & React.RefAttributes<{}>>}
 */
const JuiAccordion = forwardRef(function JuiAccordion(props, ref) {
	const {
		active = 0,
		animate = 200,
		collapsible = false,
		disabled = false,
		event = 'click',
		header = '> li > :first-child, > :not(li):even',
		heightStyle = 'auto',
		icons = defaultConfig.options.icons,
		onActivate,
		onBeforeActivate,
		onCreate,
		className,
		id,
		children,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onActivateRef = useRef(onActivate);
	const onBeforeActivateRef = useRef(onBeforeActivate);
	const onCreateRef = useRef(onCreate);

	onActivateRef.current = onActivate;
	onBeforeActivateRef.current = onBeforeActivate;
	onCreateRef.current = onCreate;

	const options = useMemo(
		() => ({
			active,
			animate,
			collapsible,
			disabled,
			event,
			header,
			heightStyle,
			icons,
			activate: (event, ui) => {
				onActivateRef.current?.(event, ui);
			},
			beforeActivate: (event, ui) => {
				onBeforeActivateRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
		}),
		[active, animate, collapsible, disabled, event, header, heightStyle, icons],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('accordion');
		if (!valid) {
			console.error('[react-jui] jQuery UI Accordion not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'accordion', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'accordion');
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
		refresh: () => {
			if (instanceRef.current) {
				callWidgetMethod(containerRef.current, 'accordion', 'refresh');
			}
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('accordion');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'accordion', 'option', 'disabled', disabled);
	}, [disabled]);

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('accordion');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'accordion', 'option', 'active', active);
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

JuiAccordion.displayName = 'JuiAccordion';

export default JuiAccordion;
