import $ from 'jquery';

/**
 * Shared utilities for jQuery UI widget integration.
 */

export const isPlainObject = (value) =>
	Object.prototype.toString.call(value) === '[object Object]';

export const cloneValue = (value) => {
	if (Array.isArray(value)) {
		return value.map((item) => cloneValue(item));
	}

	if (isPlainObject(value)) {
		return Object.fromEntries(
			Object.entries(value).map(([key, item]) => [key, cloneValue(item)]),
		);
	}

	return value;
};

export const mergeObject = (baseValue, overrideValue) => {
	if (!isPlainObject(baseValue)) {
		return cloneValue(overrideValue);
	}

	const mergedValue = cloneValue(baseValue);

	if (!isPlainObject(overrideValue)) {
		return mergedValue;
	}

	for (const [key, nextValue] of Object.entries(overrideValue)) {
		const currentValue = mergedValue[key];
		const shouldMerge = isPlainObject(currentValue) && isPlainObject(nextValue);

		mergedValue[key] = shouldMerge
			? mergeObject(currentValue, nextValue)
			: cloneValue(nextValue);
	}

	return mergedValue;
};

/**
 * Ensure jQuery UI widget is available.
 * @param {string} widgetName - jQuery UI widget name (e.g., 'accordion', 'datepicker')
 * @returns {{ $: Function, valid: boolean }}
 */
export const ensureJQueryUI = (widgetName) => {
	if (!$ || !$.fn || !$.fn[widgetName]) {
		return { $: null, valid: false };
	}

	return { $, valid: true };
};

/**
 * Get widget instance from a DOM element.
 * @param {HTMLElement} element - DOM element
 * @param {string} widgetName - jQuery UI widget name
 * @returns {Object|null} Widget instance
 */
export const getWidgetInstance = (element, widgetName) => {
	const { $, valid } = ensureJQueryUI(widgetName);
	if (!valid || !element) return null;

	const $element = $(element);
	return $element.data(`ui-${widgetName}`) || $element.data(widgetName);
};

/**
 * Initialize a jQuery UI widget on a DOM element.
 * @param {HTMLElement} element - DOM element
 * @param {string} widgetName - jQuery UI widget name
 * @param {Object} options - Widget options
 * @returns {Object|null} Widget instance
 */
export const initWidget = (element, widgetName, options = {}) => {
	const { $, valid } = ensureJQueryUI(widgetName);
	if (!valid || !element) return null;

	const $element = $(element);
	$element[widgetName](options);

	return $element.data(`ui-${widgetName}`) || $element.data(widgetName);
};

/**
 * Destroy a jQuery UI widget on a DOM element.
 * @param {HTMLElement} element - DOM element
 * @param {string} widgetName - jQuery UI widget name
 */
export const destroyWidget = (element, widgetName) => {
	const { $, valid } = ensureJQueryUI(widgetName);
	if (!valid || !element) return;

	const $element = $(element);

	try {
		if (typeof $element[widgetName] === 'function') {
			$element[widgetName]('destroy');
		}
	} catch {
		// Widget might already be destroyed
	}
};

/**
 * Call a method on a jQuery UI widget.
 * @param {HTMLElement} element - DOM element
 * @param {string} widgetName - jQuery UI widget name
 * @param {string} methodName - Method name
 * @param {...*} args - Method arguments
 * @returns {*} Method result
 */
export const callWidgetMethod = (element, widgetName, methodName, ...args) => {
	const { $, valid } = ensureJQueryUI(widgetName);
	if (!valid || !element) return null;

	const $element = $(element);
	return $element[widgetName](methodName, ...args);
};

/**
 * Set a single widget option.
 * @param {HTMLElement} element - DOM element
 * @param {string} widgetName - jQuery UI widget name
 * @param {string} key - Option key
 * @param {*} value - Option value
 */
export const setWidgetOption = (element, widgetName, key, value) => {
	return callWidgetMethod(element, widgetName, 'option', key, value);
};

/**
 * Get a single widget option.
 * @param {HTMLElement} element - DOM element
 * @param {string} widgetName - jQuery UI widget name
 * @param {string} key - Option key
 * @returns {*} Option value
 */
export const getWidgetOption = (element, widgetName, key) => {
	return callWidgetMethod(element, widgetName, 'option', key);
};

/**
 * Build merged plugin config from defaults and user overrides.
 * @param {Object} defaultConfig - Default configuration from JSON
 * @param {Object} userOptions - User-provided options
 * @returns {Object} Merged configuration
 */
export const buildPluginConfig = (defaultConfig = {}, userOptions = {}) => {
	const baseOptions = defaultConfig.options || {};
	return mergeObject(baseOptions, userOptions);
};

export default {
	isPlainObject,
	cloneValue,
	mergeObject,
	ensureJQueryUI,
	getWidgetInstance,
	initWidget,
	destroyWidget,
	callWidgetMethod,
	setWidgetOption,
	getWidgetOption,
	buildPluginConfig,
};
