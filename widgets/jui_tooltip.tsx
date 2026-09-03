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

import defaultConfig from '../plugins/tooltip_default.json';

/**
 * @typedef {Object} JuiTooltipProps
 * @property {Object} [classes] - CSS classes for tooltip elements
 * @property {string|Function} [content] - Tooltip content
 * @property {boolean} [disabled] - Disabled state
 * @property {Object|string|null} [hide] - Hide animation
 * @property {string} [items] - Selector for tooltip triggers
 * @property {Object} [position] - Tooltip position
 * @property {Object|string|null} [show] - Show animation
 * @property {string|null} [tooltipClass] - CSS class for tooltip
 * @property {Function} [onClose] - Callback when tooltip closes
 * @property {Function} [onCreate] - Callback when widget is created
 * @property {Function} [onOpen] - Callback when tooltip opens
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiTooltip - React wrapper for jQuery UI Tooltip.
 *
 * @see https://api.jqueryui.com/tooltip/
 * @type {React.ForwardRefExoticComponent<JuiTooltipProps & React.RefAttributes<{}>>}
 */
const JuiTooltip = forwardRef(function JuiTooltip(props, ref) {
	const {
		classes = defaultConfig.options.classes,
		content = null,
		disabled = false,
		hide = null,
		items = '[title]:not([disabled])',
		position = defaultConfig.options.position,
		show = null,
		tooltipClass = null,
		onClose,
		onCreate,
		onOpen,
		className,
		id,
		children,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onCloseRef = useRef(onClose);
	const onCreateRef = useRef(onCreate);
	const onOpenRef = useRef(onOpen);

	onCloseRef.current = onClose;
	onCreateRef.current = onCreate;
	onOpenRef.current = onOpen;

	const options = useMemo(
		() => ({
			classes,
			content,
			disabled,
			hide,
			items,
			position,
			show,
			tooltipClass,
			close: (event, ui) => {
				onCloseRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
			open: (event, ui) => {
				onOpenRef.current?.(event, ui);
			},
		}),
		[classes, content, disabled, hide, items, position, show, tooltipClass],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('tooltip');
		if (!valid) {
			console.error('[react-jui] jQuery UI Tooltip not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'tooltip', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'tooltip');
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
		open: () => {
			return callWidgetMethod(containerRef.current, 'tooltip', 'open');
		},
		close: () => {
			return callWidgetMethod(containerRef.current, 'tooltip', 'close');
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('tooltip');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'tooltip', 'option', 'disabled', disabled);
	}, [disabled]);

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

JuiTooltip.displayName = 'JuiTooltip';

export default JuiTooltip;
