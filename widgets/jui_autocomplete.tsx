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

import defaultConfig from '../plugins/autocomplete_default.json';

/**
 * @typedef {Object} JuiAutocompleteProps
 * @property {string|HTMLElement|Function} [appendTo] - Where to append the dropdown
 * @property {boolean} [autoFocus] - Automatically focus first item
 * @property {number} [delay] - Delay before showing suggestions
 * @property {boolean} [disabled] - Disabled state
 * @property {number} [minLength] - Minimum characters before search
 * @property {Object} [position] - Dropdown position configuration
 * @property {string|Array|Function} [source] - Data source for suggestions
 * @property {Function} [onChange] - Callback when value changes
 * @property {Function} [onClose] - Callback when dropdown closes
 * @property {Function} [onCreate] - Callback when widget is created
 * @property {Function} [onFocus] - Callback when item is focused
 * @property {Function} [onOpen] - Callback when dropdown opens
 * @property {Function} [onSearch] - Callback when search is performed
 * @property {Function} [onSelect] - Callback when item is selected
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiAutocomplete - React wrapper for jQuery UI Autocomplete.
 *
 * @see https://api.jqueryui.com/autocomplete/
 * @type {React.ForwardRefExoticComponent<JuiAutocompleteProps & React.RefAttributes<{}>>}
 */
const JuiAutocomplete = forwardRef(function JuiAutocomplete(props, ref) {
	const {
		appendTo = null,
		autoFocus = false,
		delay = 300,
		disabled = false,
		minLength = 1,
		position = defaultConfig.options.position,
		source = [],
		onChange,
		onClose,
		onCreate,
		onFocus,
		onOpen,
		onSearch,
		onSelect,
		className,
		id,
		...restProps
	} = props;

	const inputRef = useRef(null);
	const instanceRef = useRef(null);

	const onChangeRef = useRef(onChange);
	const onCloseRef = useRef(onClose);
	const onCreateRef = useRef(onCreate);
	const onFocusRef = useRef(onFocus);
	const onOpenRef = useRef(onOpen);
	const onSearchRef = useRef(onSearch);
	const onSelectRef = useRef(onSelect);

	onChangeRef.current = onChange;
	onCloseRef.current = onClose;
	onCreateRef.current = onCreate;
	onFocusRef.current = onFocus;
	onOpenRef.current = onOpen;
	onSearchRef.current = onSearch;
	onSelectRef.current = onSelect;

	const options = useMemo(
		() => ({
			appendTo,
			autoFocus,
			delay,
			disabled,
			minLength,
			position,
			source,
			change: (event, ui) => {
				onChangeRef.current?.(event, ui);
			},
			close: (event, ui) => {
				onCloseRef.current?.(event, ui);
			},
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
			focus: (event, ui) => {
				onFocusRef.current?.(event, ui);
			},
			open: (event, ui) => {
				onOpenRef.current?.(event, ui);
			},
			response: (event, ui) => {
				onSearchRef.current?.(event, ui);
			},
			select: (event, ui) => {
				onSelectRef.current?.(event, ui);
			},
		}),
		[appendTo, autoFocus, delay, disabled, minLength, position, source],
	);

	const mountWidget = useCallback(() => {
		if (!inputRef.current) return;

		const { valid } = ensureJQueryUI('autocomplete');
		if (!valid) {
			console.error('[react-jui] jQuery UI Autocomplete not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(inputRef.current, 'autocomplete', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!inputRef.current) return;

		destroyWidget(inputRef.current, 'autocomplete');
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
		search: (term) => {
			return callWidgetMethod(inputRef.current, 'autocomplete', 'search', term);
		},
		close: () => {
			return callWidgetMethod(inputRef.current, 'autocomplete', 'close');
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !inputRef.current) return;

		const { valid } = ensureJQueryUI('autocomplete');
		if (!valid) return;

		callWidgetMethod(inputRef.current, 'autocomplete', 'option', 'disabled', disabled);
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

JuiAutocomplete.displayName = 'JuiAutocomplete';

export default JuiAutocomplete;
