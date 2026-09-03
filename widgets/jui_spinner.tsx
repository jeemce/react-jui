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

import defaultConfig from '../plugins/spinner_default.json';

/**
 * @typedef {Object} JuiSpinnerProps
 * @property {string|null} [culture] - Culture for number formatting
 * @property {boolean} [disabled] - Disabled state
 * @property {Object} [icons] - Up/down icons
 * @property {boolean} [incremental] - Incremental spin
 * @property {number|null} [max] - Maximum value
 * @property {number|null} [min] - Minimum value
 * @property {string|null} [numberFormat] - Number format string
 * @property {number} [page] - Page increment
 * @property {number|null} [step] - Step increment
 * @property {number|string|null} [value] - Initial value
 * @property {Function} [onChange] - Callback when value changes
 * @property {Function} [onCreate] - Callback when widget is created
 * @property {Function} [onStart] - Callback when spin starts
 * @property {Function} [onSpin] - Callback during spin
 * @property {Function} [onStop] - Callback when spin stops
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiSpinner - React wrapper for jQuery UI Spinner.
 *
 * @see https://api.jqueryui.com/spinner/
 * @type {React.ForwardRefExoticComponent<JuiSpinnerProps & React.RefAttributes<{}>>}
 */
const JuiSpinner = forwardRef(function JuiSpinner(props, ref) {
	const {
		culture = null,
		disabled = false,
		icons = defaultConfig.options.icons,
		incremental = true,
		max = null,
		min = null,
		numberFormat = null,
		page = 10,
		step = null,
		value = null,
		onChange,
		onCreate,
		onStart,
		onSpin,
		onStop,
		className,
		id,
		...restProps
	} = props;

	const inputRef = useRef(null);
	const instanceRef = useRef(null);

	const onChangeRef = useRef(onChange);
	const onCreateRef = useRef(onCreate);
	const onStartRef = useRef(onStart);
	const onSpinRef = useRef(onSpin);
	const onStopRef = useRef(onStop);

	onChangeRef.current = onChange;
	onCreateRef.current = onCreate;
	onStartRef.current = onStart;
	onSpinRef.current = onSpin;
	onStopRef.current = onStop;

	const options = useMemo(
		() => ({
			culture,
			disabled,
			icons,
			incremental,
			max,
			min,
			numberFormat,
			page,
			step,
			value,
			change: (event, ui) => {
				onChangeRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
			start: (event, ui) => {
				onStartRef.current?.(event, ui);
			},
			spin: (event, ui) => {
				onSpinRef.current?.(event, ui);
			},
			stop: (event, ui) => {
				onStopRef.current?.(event, ui);
			},
		}),
		[culture, disabled, icons, incremental, max, min, numberFormat, page, step, value],
	);

	const mountWidget = useCallback(() => {
		if (!inputRef.current) return;

		const { valid } = ensureJQueryUI('spinner');
		if (!valid) {
			console.error('[react-jui] jQuery UI Spinner not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(inputRef.current, 'spinner', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!inputRef.current) return;

		destroyWidget(inputRef.current, 'spinner');
		instanceRef.current = null;
	}, []);

	useImperativeHandle(ref, () => ({
		get instance() {
			return instanceRef.current;
		},
		get element() {
			return inputRef.current;
		},
		destroy: unmountWidget,
		value: (newValue) => {
			return callWidgetMethod(inputRef.current, 'spinner', 'value', newValue);
		},
		pageUp: (pages) => {
			return callWidgetMethod(inputRef.current, 'spinner', 'pageUp', pages);
		},
		pageDown: (pages) => {
			return callWidgetMethod(inputRef.current, 'spinner', 'pageDown', pages);
		},
		stepUp: (steps) => {
			return callWidgetMethod(inputRef.current, 'spinner', 'stepUp', steps);
		},
		stepDown: (steps) => {
			return callWidgetMethod(inputRef.current, 'spinner', 'stepDown', steps);
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !inputRef.current) return;

		const { valid } = ensureJQueryUI('spinner');
		if (!valid) return;

		callWidgetMethod(inputRef.current, 'spinner', 'option', 'disabled', disabled);
	}, [disabled]);

	return (
		<input
			ref={inputRef}
			type="text"
			className={className}
			id={id}
			disabled={disabled}
			{...restProps}
		/>
	);
});

JuiSpinner.displayName = 'JuiSpinner';

export default JuiSpinner;
