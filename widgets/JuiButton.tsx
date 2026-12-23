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
 * @typedef {Object} JuiButtonProps
 * @property {boolean} [disabled] - Disabled state
 * @property {string} [icon] - Icon class name
 * @property {string} [iconPosition] - Icon position ('beginning' or 'end')
 * @property {string} [label] - Button label text
 * @property {boolean} [text] - Show text
 * @property {boolean} [checkbox] - Checkbox mode
 * @property {string} [radio] - Radio group name
 * @property {Function} [onCreate] - Callback when widget is created
 * @property {string} [className] - CSS class name
 * @property {string} [id] - HTML id
 */

/**
 * JuiButton - React wrapper for jQuery UI Button.
 *
 * @see https://api.jqueryui.com/button/
 * @type {React.ForwardRefExoticComponent<JuiButtonProps & React.RefAttributes<{}>>}
 */
const JuiButton = forwardRef(function JuiButton(props, ref) {
	const {
		disabled = false,
		icon = null,
		iconPosition = 'beginning',
		label = null,
		text = true,
		checkbox = false,
		radio = null,
		onCreate,
		className,
		id,
		children,
		...restProps
	} = props;

	const containerRef = useRef(null);
	const instanceRef = useRef(null);

	const onCreateRef = useRef(onCreate);
	onCreateRef.current = onCreate;

	const options = useMemo(
		() => ({
			disabled,
			icon,
			iconPosition,
			label: label || (typeof children === 'string' ? children : null),
			text,
			create: (event, ui) => {
				onCreateRef.current?.(event, ui);
			},
		}),
		[disabled, icon, iconPosition, label, text],
	);

	const mountWidget = useCallback(() => {
		if (!containerRef.current) return;

		const { valid } = ensureJQueryUI('button');
		if (!valid) {
			console.error('[react-jui] jQuery UI Button not found.');
			return;
		}

		if (instanceRef.current) {
			unmountWidget();
		}

		const instance = initWidget(containerRef.current, 'button', options);
		instanceRef.current = instance;
	}, [options]);

	const unmountWidget = useCallback(() => {
		if (!containerRef.current) return;

		destroyWidget(containerRef.current, 'button');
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
				callWidgetMethod(containerRef.current, 'button', 'refresh');
			}
		},
	}));

	useEffect(() => {
		mountWidget();
		return () => unmountWidget();
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (!instanceRef.current || !containerRef.current) return;

		const { valid } = ensureJQueryUI('button');
		if (!valid) return;

		callWidgetMethod(containerRef.current, 'button', 'option', 'disabled', disabled);
	}, [disabled]);

	const Tag = checkbox ? 'input' : 'button';
	const tagProps = checkbox
		? { type: 'checkbox', checked: restProps.checked, ...restProps }
		: { type: 'button', ...restProps };

	return (
		<Tag
			ref={containerRef}
			className={className}
			id={id}
			disabled={disabled}
			{...tagProps}
		>
			{children}
		</Tag>
	);
});

JuiButton.displayName = 'JuiButton';

export default JuiButton;
