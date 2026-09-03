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

import defaultConfig from '../plugins/datepicker_default.json';

/**
 * @typedef {Object} JuiDatepickerProps
 * @property {string} [altField] - Alternate field for selected date
 * @property {string} [altFormat] - Format for alternate field
 * @property {string} [appendText] - Text to append to input
 * @property {boolean} [autoSize] - Auto-size input to date format
 * @property {boolean} [changeMonth] - Allow month selection
 * @property {boolean} [changeYear] - Allow year selection
 * @property {string} [closeText] - Text for close button
 * @property {boolean} [constrainInput] - Constrain input to date format
 * @property {string} [currentText] - Text for today button
 * @property {string} [dateFormat] - Date format string
 * @property {Array} [dayNames] - Full day names
 * @property {Array} [dayNamesMin] - Minimized day names
 * @property {Array} [dayNamesShort] - Short day names
 * @property {string|Date} [defaultDate] - Default date
 * @property {boolean} [disabled] - Disabled state
 * @property {number} [firstDay] - First day of week (0=Sunday)
 * @property {string|Date} [maxDate] - Maximum selectable date
 * @property {string|Date} [minDate] - Minimum selectable date
 * @property {Array} [monthNames] - Full month names
 * @property {Array} [monthNamesShort] - Short month names
 * @property {string} [nextText] - Text for next button
 * @property {number|Array} [numberOfMonths] - Number of months to show
 * @property {string} [prevText] - Text for previous button
 * @property {boolean} [showButtonPanel] - Show button panel
 * @property {boolean} [showWeek] - Show week number
 * @property {string} [yearRange] - Year range
 * @property {Function} [onChangeMonthYear] - Callback when month/year changes
 * @property {Function} [onClose] - Callback when datepicker closes
 * @property {Function} [onSelect] - Callback when date is selected
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiDatepicker - React wrapper for jQuery UI Datepicker.
 *
 * @see https://api.jqueryui.com/datepicker/
 * @type {React.ForwardRefExoticComponent<JuiDatepickerProps & React.RefAttributes<{}>>}
 */
const JuiDatepicker = forwardRef(function JuiDatepicker(props, ref) {
	const {
		altField = '',
		altFormat = '',
		appendText = '',
		autoSize = false,
		changeMonth = false,
		changeYear = false,
		closeText = 'Done',
		constrainInput = true,
		currentText = 'Today',
		dateFormat = 'mm/dd/yy',
		dayNames = defaultConfig.options.dayNames,
		dayNamesMin = defaultConfig.options.dayNamesMin,
		dayNamesShort = defaultConfig.options.dayNamesShort,
		defaultDate = null,
		disabled = false,
		firstDay = 0,
		gotoCurrent = false,
		hideIfNoPrevNext = false,
		maxDate = null,
		minDate = null,
		monthNames = defaultConfig.options.monthNames,
		monthNamesShort = defaultConfig.options.monthNamesShort,
		navigationAsDateFormat = false,
		nextText = 'Next',
		numberOfMonths = 1,
		prevText = 'Prev',
		selectOtherMonths = false,
		shortYearCutoff = '+10',
		showAnim = 'show',
		showButtonPanel = false,
		showCurrentAtPos = 0,
		showMonthAfterYear = false,
		showOn = 'focus',
		showOtherMonths = false,
		showWeek = false,
		stepMonths = 1,
		weekHeader = 'Wk',
		yearRange = 'c-10:c+10',
		yearSuffix = '',
		onChangeMonthYear,
		onClose,
		onSelect,
		className,
		id,
		...restProps
	} = props;

	const inputRef = useRef(null);
	const instanceRef = useRef(null);

	const onChangeMonthYearRef = useRef(onChangeMonthYear);
	const onCloseRef = useRef(onClose);
	const onSelectRef = useRef(onSelect);

	onChangeMonthYearRef.current = onChangeMonthYear;
	onCloseRef.current = onClose;
	onSelectRef.current = onSelect;

	const options = useMemo(
		() => ({
			altField,
			altFormat,
			appendText,
			autoSize,
			changeMonth,
			changeYear,
			closeText,
			constrainInput,
			currentText,
			dateFormat,
			dayNames,
			dayNamesMin,
			dayNamesShort,
			defaultDate,
			disabled,
			firstDay,
			gotoCurrent,
			hideIfNoPrevNext,
			maxDate,
			minDate,
			monthNames,
			monthNamesShort,
			navigationAsDateFormat,
			nextText,
			numberOfMonths,
			prevText,
			selectOtherMonths,
			shortYearCutoff,
			showAnim,
			showButtonPanel,
			showCurrentAtPos,
			showMonthAfterYear,
			showOn,
			showOtherMonths,
			showWeek,
			stepMonths,
			weekHeader,
			yearRange,
			yearSuffix,
			onChangeMonthYear: (date, inst) => {
				onChangeMonthYearRef.current?.(date, inst);
			},
			onClose: (dateText, inst) => {
				onCloseRef.current?.(dateText, inst);
			},
			onSelect: (dateText, inst) => {
				onSelectRef.current?.(dateText, inst);
			},
		}),
		[
			altField, altFormat, appendText, autoSize, changeMonth, changeYear,
			closeText, constrainInput, currentText, dateFormat, dayNames,
			dayNamesMin, dayNamesShort, defaultDate, disabled, firstDay,
			gotoCurrent, hideIfNoPrevNext, maxDate, minDate, monthNames,
			monthNamesShort, navigationAsDateFormat, nextText, numberOfMonths,
			prevText, selectOtherMonths, shortYearCutoff, showAnim,
			showButtonPanel, showCurrentAtPos, showMonthAfterYear, showOn,
			showOtherMonths, showWeek, stepMonths, weekHeader, yearRange,
			yearSuffix,
		],
	);

	const mountWidget = useCallback(() => {
		if (!inputRef.current) return;

		const { valid } = ensureJQueryUI('datepicker');
		if (!valid) {
			console.error('[react-jui] jQuery UI Datepicker not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(inputRef.current, 'datepicker', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!inputRef.current) return;

		destroyWidget(inputRef.current, 'datepicker');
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
		show: () => {
			return callWidgetMethod(inputRef.current, 'datepicker', 'show');
		},
		hide: () => {
			return callWidgetMethod(inputRef.current, 'datepicker', 'hide');
		},
		getDate: () => {
			return callWidgetMethod(inputRef.current, 'datepicker', 'getDate');
		},
		setDate: (date) => {
			return callWidgetMethod(inputRef.current, 'datepicker', 'setDate', date);
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !inputRef.current) return;

		const { valid } = ensureJQueryUI('datepicker');
		if (!valid) return;

		callWidgetMethod(inputRef.current, 'datepicker', 'option', 'disabled', disabled);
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

JuiDatepicker.displayName = 'JuiDatepicker';

export default JuiDatepicker;
