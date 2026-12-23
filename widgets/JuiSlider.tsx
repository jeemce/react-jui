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
 * @typedef {Object} JuiSliderProps
 * @property {boolean|number|string|Object} [animate] - Animation settings
 * @property {boolean} [disabled] - Disabled state
 * @property {number} [max] - Maximum value
 * @property {number} [min] - Minimum value
 * @property {string} [orientation] - 'horizontal' or 'vertical'
 * @property {boolean|string} [range] - Range slider mode
 * @property {number} [step] - Step increment
 * @property {number} [value] - Current value
 * @property {Array} [values] - Values for range slider
 * @property {Function} [onChange] - Callback when value changes
 * @property {Function} [onCreate] - Callback when widget is created
 * @property {Function} [onSlide] - Callback when sliding
 * @property {Function} [onStart] - Callback when slide starts
 * @property {Function} [onStop] - Callback when slide stops
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiSlider - React wrapper for jQuery UI Slider.
 *
 * @see https://api.jqueryui.com/slider/
 * @type {React.ForwardRefExoticComponent<JuiSliderProps & React.RefAttributes<{}>>}
 */
const JuiSlider = forwardRef(function JuiSlider(props, ref) {
	const {
		animate = false,
		disabled = false,
		max = 100,
		min = 0,
		orientation = 'horizontal',
		range = false,
		step = 1,
		value = 0,
		values = null,
		onChange,
		onCreate,
		onSlide,
		onStart,
		onStop,
		className,
		id,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onChangeRef = useRef(onChange);
	const onCreateRef = useRef(onCreate);
	const onSlideRef = useRef(onSlide);
	const onStartRef = useRef(onStart);
	const onStopRef = useRef(onStop);

	onChangeRef.current = onChange;
	onCreateRef.current = onCreate;
	onSlideRef.current = onSlide;
	onStartRef.current = onStart;
	onStopRef.current = onStop;

	const options = useMemo(
		() => ({
			animate,
			disabled,
			max,
			min,
			orientation,
			range,
			step,
			value,
			values,
			change: (event, ui) => {
				onChangeRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
			slide: (event, ui) => {
				onSlideRef.current?.(event, ui);
			},
			start: (event, ui) => {
				onStartRef.current?.(event, ui);
			},
			stop: (event, ui) => {
				onStopRef.current?.(event, ui);
			},
		}),
		[animate, disabled, max, min, orientation, range, step, value, values],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('slider');
		if (!valid) {
			console.error('[react-jui] jQuery UI Slider not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'slider', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'slider');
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
			return callWidgetMethod(containerRef.current, 'slider', 'value', newValue);
		},
		values: (index, newValue) => {
			return callWidgetMethod(containerRef.current, 'slider', 'values', index, newValue);
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('slider');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'slider', 'option', 'disabled', disabled);
	}, [disabled]);

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('slider');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'slider', 'value', value);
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

JuiSlider.displayName = 'JuiSlider';

export default JuiSlider;
