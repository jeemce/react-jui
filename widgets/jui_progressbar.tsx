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
 * @typedef {Object} JuiProgressbarProps
 * @property {boolean} [disabled] - Disabled state
 * @property {number} [max] - Maximum value
 * @property {number} [value] - Current value
 * @property {Function} [onChange] - Callback when value changes
 * @property {Function} [onComplete] - Callback when progress completes
 * @property {Function} [onCreate] - Callback when widget is created
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiProgressbar - React wrapper for jQuery UI Progressbar.
 *
 * @see https://api.jqueryui.com/progressbar/
 * @type {React.ForwardRefExoticComponent<JuiProgressbarProps & React.RefAttributes<{}>>}
 */
const JuiProgressbar = forwardRef(function JuiProgressbar(props, ref) {
	const {
		disabled = false,
		max = 100,
		value = 0,
		onChange,
		onComplete,
		onCreate,
		className,
		id,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onChangeRef = useRef(onChange);
	const onCompleteRef = useRef(onComplete);
	const onCreateRef = useRef(onCreate);

	onChangeRef.current = onChange;
	onCompleteRef.current = onComplete;
	onCreateRef.current = onCreate;

	const options = useMemo(
		() => ({
			disabled,
			max,
			value,
			change: (event, ui) => {
				onChangeRef.current?.(event, ui);
			},
			complete: (event, ui) => {
				onCompleteRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
		}),
		[disabled, max, value],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('progressbar');
		if (!valid) {
			console.error('[react-jui] jQuery UI Progressbar not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'progressbar', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'progressbar');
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
		value: (newValue) => {
			return callWidgetMethod(containerRef.current, 'progressbar', 'value', newValue);
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('progressbar');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'progressbar', 'option', 'disabled', disabled);
	}, [disabled]);

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('progressbar');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'progressbar', 'value', value);
	}, [value]);

	return (
		<div
			ref={containerRef}
			className={className}
			id={id}
			{...restProps}
		/>
	);
});

JuiProgressbar.displayName = 'JuiProgressbar';

export default JuiProgressbar;
